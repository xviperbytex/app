from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Assessment Models
class FineMotorChecks(BaseModel):
    grip: bool = False
    slope: bool = False
    formation: bool = False

class LiteracyScores(BaseModel):
    gpc_score: int = 0
    gpc_total: int = 23
    blending_score: int = 0
    blending_total: int = 10
    tricky_score: int = 0
    tricky_total: int = 5
    segmenting_score: int = 0
    segmenting_total: int = 10

class AssessmentResults(BaseModel):
    gpc_percentage: float
    gpc_mastery: bool
    blending_percentage: float
    blending_mastery: bool
    tricky_percentage: float
    tricky_mastery: bool
    segmenting_percentage: float
    segmenting_mastery: bool
    overall_mastery: bool

class Assessment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    student_name: str
    assessment_date: str
    fine_motor: FineMotorChecks
    literacy_scores: LiteracyScores
    assessor_notes: str = ""
    results: AssessmentResults
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AssessmentCreate(BaseModel):
    student_name: str
    assessment_date: str
    fine_motor: FineMotorChecks
    literacy_scores: LiteracyScores
    assessor_notes: str = ""
    results: AssessmentResults


# Routes
@api_router.get("/")
async def root():
    return {"message": "Phonics Diagnostic Tool API"}

@api_router.post("/assessments", response_model=Assessment)
async def create_assessment(input: AssessmentCreate):
    assessment_dict = input.model_dump()
    assessment_obj = Assessment(**assessment_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = assessment_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.assessments.insert_one(doc)
    return assessment_obj

@api_router.get("/assessments", response_model=List[Assessment])
async def get_assessments():
    # Get all assessments sorted by created_at descending
    assessments = await db.assessments.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for assessment in assessments:
        if isinstance(assessment['created_at'], str):
            assessment['created_at'] = datetime.fromisoformat(assessment['created_at'])
    
    return assessments

@api_router.get("/assessments/{assessment_id}", response_model=Assessment)
async def get_assessment(assessment_id: str):
    assessment = await db.assessments.find_one({"id": assessment_id}, {"_id": 0})
    
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")
    
    # Convert ISO string timestamp back to datetime object
    if isinstance(assessment['created_at'], str):
        assessment['created_at'] = datetime.fromisoformat(assessment['created_at'])
    
    return assessment


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
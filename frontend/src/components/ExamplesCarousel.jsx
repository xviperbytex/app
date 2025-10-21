import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ExamplesCarousel = ({ items, title, type = 'text' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="flex items-center gap-2 text-sm text-cyan-700 hover:text-cyan-800 font-medium transition-colors bg-cyan-50 hover:bg-cyan-100 px-3 py-2 rounded-md border border-cyan-200"
      >
        <BookOpen className="w-4 h-4" />
        View {title} Examples
      </button>
    );
  }

  return (
    <div className="mt-3 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg border-2 border-cyan-200 p-4 shadow-sm">
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-sm font-semibold text-cyan-900">{title} Examples</h4>
        <button
          onClick={() => setIsExpanded(false)}
          className="text-xs text-gray-600 hover:text-gray-800 underline"
        >
          Hide
        </button>
      </div>

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <Button
            onClick={prevSlide}
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0 shrink-0 bg-white hover:bg-cyan-100"
            disabled={items.length <= 1}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="flex-1 min-h-[100px] flex items-center justify-center">
            {type === 'grapheme' ? (
              <div className="text-center">
                <div className="text-5xl font-bold text-cyan-800 mb-2 bg-white rounded-lg px-8 py-4 shadow-md border-2 border-cyan-300">
                  {items[currentIndex].display}
                </div>
                <p className="text-xs text-gray-600 mt-2">{items[currentIndex].description}</p>
              </div>
            ) : type === 'word' ? (
              <div className="text-center">
                <div className="text-4xl font-bold text-indigo-800 mb-2 bg-white rounded-lg px-6 py-3 shadow-md border-2 border-indigo-300 tracking-wider">
                  {items[currentIndex].display}
                </div>
                <p className="text-xs text-gray-600 mt-2">{items[currentIndex].description}</p>
              </div>
            ) : type === 'tricky' ? (
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-800 mb-2 bg-white rounded-lg px-6 py-3 shadow-md border-2 border-purple-300">
                  {items[currentIndex].display}
                </div>
                <p className="text-xs text-gray-600 mt-2">{items[currentIndex].description}</p>
              </div>
            ) : (
              <div className="text-lg text-gray-700">{items[currentIndex].display}</div>
            )}
          </div>

          <Button
            onClick={nextSlide}
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0 shrink-0 bg-white hover:bg-cyan-100"
            disabled={items.length <= 1}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex justify-center gap-1.5 mt-3">
          {items.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-1.5 rounded-full transition-all ${
                index === currentIndex
                  ? 'w-6 bg-cyan-600'
                  : 'w-1.5 bg-cyan-300 hover:bg-cyan-400'
              }`}
            />
          ))}
        </div>

        <div className="text-center mt-2 text-xs text-gray-600">
          {currentIndex + 1} of {items.length}
        </div>
      </div>
    </div>
  );
};

export default ExamplesCarousel;

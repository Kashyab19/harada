'use client'

import { useState, useEffect } from 'react'

const quotes = [
  // Entrepreneurs
  {
    text: "The way to get started is to quit talking and begin doing.",
    author: "Walt Disney",
    category: "Entrepreneur"
  },
  {
    text: "Innovation distinguishes between a leader and a follower.",
    author: "Steve Jobs",
    category: "Entrepreneur"
  },
  {
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
    category: "Entrepreneur"
  },
  {
    text: "Don't be afraid to give up the good to go for the great.",
    author: "John D. Rockefeller",
    category: "Entrepreneur"
  },
  {
    text: "Success is walking from failure to failure with no loss of enthusiasm.",
    author: "Winston Churchill",
    category: "Entrepreneur"
  },
  {
    text: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
    category: "Entrepreneur"
  },
  {
    text: "It's not about ideas. It's about making ideas happen.",
    author: "Scott Belsky",
    category: "Entrepreneur"
  },
  {
    text: "The only limit to our realization of tomorrow will be our doubts of today.",
    author: "Franklin D. Roosevelt",
    category: "Entrepreneur"
  },
  
  // Sports People
  {
    text: "Hard work beats talent when talent doesn't work hard.",
    author: "Tim Notke",
    category: "Sports"
  },
  {
    text: "I've failed over and over and over again in my life. And that is why I succeed.",
    author: "Michael Jordan",
    category: "Sports"
  },
  {
    text: "The only way to prove you are a good sport is to lose.",
    author: "Ernie Banks",
    category: "Sports"
  },
  {
    text: "Champions aren't made in gyms. Champions are made from something they have deep inside them.",
    author: "Muhammad Ali",
    category: "Sports"
  },
  {
    text: "Success is no accident. It is hard work, perseverance, learning, studying, sacrifice and most of all, love of what you are doing.",
    author: "Pelé",
    category: "Sports"
  },
  {
    text: "You miss 100% of the shots you don't take.",
    author: "Wayne Gretzky",
    category: "Sports"
  },
  {
    text: "The difference between the impossible and the possible lies in a person's determination.",
    author: "Tommy Lasorda",
    category: "Sports"
  },
  {
    text: "I am building a fire, and every day I train, I add more fuel. At just the right moment, I light the match.",
    author: "Mia Hamm",
    category: "Sports"
  },
  
  // Philosophers
  {
    text: "The unexamined life is not worth living.",
    author: "Socrates",
    category: "Philosopher"
  },
  {
    text: "It does not matter how slowly you go as long as you do not stop.",
    author: "Confucius",
    category: "Philosopher"
  },
  {
    text: "The journey of a thousand miles begins with one step.",
    author: "Lao Tzu",
    category: "Philosopher"
  },
  {
    text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    author: "Aristotle",
    category: "Philosopher"
  },
  {
    text: "The only true wisdom is in knowing you know nothing.",
    author: "Socrates",
    category: "Philosopher"
  },
  {
    text: "Life is what happens to you while you're busy making other plans.",
    author: "John Lennon",
    category: "Philosopher"
  },
  {
    text: "The mind is everything. What you think you become.",
    author: "Buddha",
    category: "Philosopher"
  },
  {
    text: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein",
    category: "Philosopher"
  },
  {
    text: "The best time to plant a tree was 20 years ago. The second best time is now.",
    author: "Chinese Proverb",
    category: "Philosopher"
  },
  {
    text: "You have power over your mind - not outside events. Realize this, and you will find strength.",
    author: "Marcus Aurelius",
    category: "Philosopher"
  }
]

export default function QuoteOfTheDay() {
  const [quote, setQuote] = useState(quotes[0])

  useEffect(() => {
    // Get a random quote on mount
    const randomIndex = Math.floor(Math.random() * quotes.length)
    setQuote(quotes[randomIndex])
  }, [])

  const getNewQuote = () => {
    const randomIndex = Math.floor(Math.random() * quotes.length)
    setQuote(quotes[randomIndex])
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 md:p-6 border border-blue-100 mb-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <blockquote className="text-base md:text-lg text-gray-800 font-medium leading-relaxed mb-2">
            "{quote.text}"
          </blockquote>
          <cite className="text-sm text-gray-600 not-italic font-medium">
            — {quote.author}
          </cite>
        </div>
        <button
          onClick={getNewQuote}
          className="p-2 rounded-md hover:bg-blue-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400 flex-shrink-0"
          aria-label="Get new quote"
          title="Get new quote"
        >
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
    </div>
  )
}


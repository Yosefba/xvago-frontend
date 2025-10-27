import React, { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';

interface DescriptionItem {
  title: string;
  paragraphs: string[];
}

interface HotelDescriptionProps {
  description?: DescriptionItem[];
}

const HotelDescription: React.FC<HotelDescriptionProps> = ({ description }) => {
  const [visibleSections, setVisibleSections] = useState<Set<number>>(new Set());
  const [activeSection, setActiveSection] = useState<number>(0);
  const [isSticky, setIsSticky] = useState(false);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    // Observer for fade-in animations
    sectionRefs.current.forEach((ref, index) => {
      if (ref) {
        const observer = new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                setTimeout(() => {
                  setVisibleSections(prev => new Set(prev).add(index));
                }, index * 100);
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
        );

        observer.observe(ref);
        observers.push(observer);
      }
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
    };
  }, [description]);

  // Track active section and sticky header
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || !headerRef.current) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const headerHeight = headerRef.current.offsetHeight;

      // Check if header should be sticky
      setIsSticky(containerRect.top < 0 && containerRect.bottom > headerHeight);

      // Find active section
      let currentActive = 0;
      sectionRefs.current.forEach((ref, index) => {
        if (ref) {
          const rect = ref.getBoundingClientRect();
          if (rect.top < window.innerHeight / 2 && rect.bottom > window.innerHeight / 2) {
            currentActive = index;
          }
        }
      });
      setActiveSection(currentActive);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [description]);

  const mockDescription: DescriptionItem[] = description || [
    {
      title: 'Welcome to Paradise',
      paragraphs: [
        'Experience luxury redefined in our five-star resort nestled in the heart of paradise. Every corner of our property has been designed with your comfort and delight in mind.',
        'From the moment you arrive, our dedicated staff ensures your stay is nothing short of extraordinary.',
      ],
    },
    {
      title: 'World-Class Amenities',
      paragraphs: [
        'Indulge in our state-of-the-art spa, Olympic-sized infinity pool, and fully-equipped fitness center. Our facilities are designed to cater to both relaxation and recreation.',
        'Enjoy complimentary high-speed WiFi throughout the property, 24-hour room service, and concierge services to make your stay seamless.',
      ],
    },
    {
      title: 'Culinary Excellence',
      paragraphs: [
        'Savor internationally-inspired cuisine at our award-winning restaurants. Our master chefs use only the finest locally-sourced ingredients to create unforgettable dining experiences.',
        'From casual poolside dining to elegant fine dining, we offer diverse culinary options to satisfy every palate.',
      ],
    },
    {
      title: 'Prime Location',
      paragraphs: [
        "Situated just minutes from the city's main attractions, our hotel offers the perfect balance of tranquility and accessibility.",
        'Explore nearby beaches, shopping districts, and cultural landmarks, all within easy reach of our property.',
      ],
    },
  ];

  const displayDescription = mockDescription;

  return (
    <div
      ref={containerRef}
      className="relative rounded-none md:rounded-3xl bg-gray-50 border border-gray-200 overflow-hidden transition-all duration-300"
    >
      {/* Main Header with gradient */}
      <div
        ref={headerRef}
        className={`relative p-4 sm:p-6 md:p-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600 overflow-hidden transition-all duration-300 ${
          isSticky ? 'shadow-2xl' : ''
        }`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.15),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>

        <h2 className="relative text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight flex items-center gap-2 sm:gap-3">
          <Info size={24} className="sm:w-7 sm:h-7 flex-shrink-0 drop-shadow-lg" strokeWidth={2.5} />
          <span className="drop-shadow-lg">About This Hotel</span>
        </h2>
      </div>

      {/* Sticky Dynamic Header */}
      <div
        className={`sticky top-0 z-10 transition-all duration-300 ${
          isSticky ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
      >
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 px-4 sm:px-6 md:px-8 py-3 sm:py-4 shadow-lg backdrop-blur-sm">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex-1">
              <h3 className="text-sm sm:text-base md:text-lg font-semibold text-white tracking-tight truncate">
                {displayDescription[activeSection]?.title}
              </h3>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              {displayDescription.map((_, index) => (
                <div
                  key={index}
                  className={`transition-all duration-300 rounded-full ${
                    index === activeSection
                      ? 'w-6 sm:w-8 h-1.5 sm:h-2 bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]'
                      : 'w-1.5 sm:w-2 h-1.5 sm:h-2 bg-white/40 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-6 md:p-8">
        {Array.isArray(displayDescription) && displayDescription.length > 0 ? (
          <div className="flex flex-col gap-4 sm:gap-6">
            {displayDescription.map((d: DescriptionItem, index) => (
              <div
                key={index}
                ref={el => {
                  sectionRefs.current[index] = el;
                }}
                className={`transition-all duration-700 ease-out ${
                  visibleSections.has(index) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
              >
                {/* Section Card */}
                <div className="group relative p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-xl hover:border-indigo-200 hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                  {/* Animated left border */}
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 via-purple-500 to-purple-600 scale-y-0 group-hover:scale-y-100 transition-transform duration-500 origin-top"></div>

                  {/* Background glow effect on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/0 via-purple-50/0 to-indigo-50/0 group-hover:from-indigo-50/50 group-hover:via-purple-50/30 group-hover:to-indigo-50/50 transition-all duration-500 opacity-0 group-hover:opacity-100"></div>

                  <div className="relative">
                    {/* Section Title */}
                    <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-800 mb-3 sm:mb-4 tracking-tight flex items-center gap-2 sm:gap-3">
                      <span className="relative flex-shrink-0">
                        <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-indigo-500 block shadow-[0_0_0_3px_rgba(99,102,241,0.2)] sm:shadow-[0_0_0_4px_rgba(99,102,241,0.2)] group-hover:shadow-[0_0_0_6px_rgba(99,102,241,0.3)] transition-all duration-300"></span>
                        <span className="absolute inset-0 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-indigo-400 animate-ping opacity-0 group-hover:opacity-75"></span>
                      </span>
                      {d.title}
                    </h3>

                    {/* Paragraphs */}
                    <div className="flex flex-col gap-2.5 sm:gap-3 pl-3 sm:pl-5">
                      {d.paragraphs.map((p, pIndex) => (
                        <p key={pIndex} className="text-gray-600 leading-relaxed text-sm sm:text-[0.9375rem] md:text-base tracking-wide">
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Elegant divider between sections */}
                {index < displayDescription.length - 1 && (
                  <div className="flex items-center gap-3 sm:gap-4 my-4 sm:my-5">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gray-300 to-gray-300 opacity-60"></div>
                    <div className="relative">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 opacity-60"></div>
                      <div className="absolute inset-0 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 blur-sm opacity-40"></div>
                    </div>
                    <div className="flex-1 h-px bg-gradient-to-l from-transparent via-gray-300 to-gray-300 opacity-60"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-6 sm:p-8 text-center rounded-xl sm:rounded-2xl bg-white border-2 border-dashed border-gray-300">
            <p className="text-gray-400 leading-relaxed text-sm sm:text-[0.9375rem]">No description available for this hotel.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelDescription;

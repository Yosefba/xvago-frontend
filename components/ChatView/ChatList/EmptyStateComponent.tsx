'use client'
import { MessageCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'

export default function EmptyStateComponent({ isExpanded = true }) {
  const t = useTranslations()

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <div className="flex max-w-[500px] flex-col items-center justify-center px-6 text-center">
        {/* Animated icon container with gradient border */}
        <div
          className="relative mb-6 transition-all duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
          style={{
            width: isExpanded ? '100px' : '70px',
            height: isExpanded ? '100px' : '70px',
          }}
        >
          {/* Morphing gradient background */}
          <div
            className="animate-morph absolute opacity-15"
            style={{
              inset: '-3px',
              background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))',
              borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%',
            }}
          />

          {/* Glassmorphic card */}
          <div
            className="flex h-full w-full items-center justify-center rounded-3xl transition-all duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-1"
            style={{
              background:
                'linear-gradient(135deg, hsl(var(--primary) / 0.1) 0%, hsl(var(--secondary) / 0.1) 100%)',
              backdropFilter: 'blur(10px)',
              border: '1px solid hsl(var(--primary) / 0.1)',
              boxShadow: '0 8px 32px hsl(var(--primary) / 0.12)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow = '0 16px 48px hsl(var(--primary) / 0.2)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow = '0 8px 32px hsl(var(--primary) / 0.12)'
            }}
          >
            <div
              className="from-primary to-secondary bg-gradient-to-br bg-clip-text text-transparent transition-all duration-300 ease-in-out"
              style={{
                fontSize: isExpanded ? '48px' : '36px',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              <MessageCircle
                className="transition-all duration-300"
                style={{
                  width: isExpanded ? '48px' : '36px',
                  height: isExpanded ? '48px' : '36px',
                  stroke: 'url(#gradient)',
                }}
              />
              <svg width="0" height="0">
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="hsl(var(--secondary))" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        {isExpanded && (
          <div className="animate-fadeInUp">
            <h2
              className="from-foreground to-foreground/70 mb-3 bg-gradient-to-br bg-clip-text text-2xl font-bold text-transparent"
              style={{
                letterSpacing: '-0.02em',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {t('chatList.emptyStateTitle')}
            </h2>
            <p
              className="text-muted-foreground/80 max-w-[280px] leading-relaxed font-normal"
              style={{ fontSize: '0.95rem' }}
            >
              {t('chatList.emptyStateDescription')}
            </p>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes morph {
          0%, 100% {
            border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%;
          }
          25% {
            border-radius: 58% 42% 75% 25% / 76% 46% 54% 24%;
          }
          50% {
            border-radius: 50% 50% 33% 67% / 55% 27% 73% 45%;
          }
          75% {
            border-radius: 33% 67% 58% 42% / 63% 68% 32% 37%;
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-morph {
          animation: morph 8s ease-in-out infinite;
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out;
        }
      }`}</style>
    </div>
  )
}

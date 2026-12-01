// src/modules/profile/components/side-navigation.tsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { User, Briefcase, Award, GraduationCap, Sparkles } from 'lucide-react'

const sectionIds = ['introduction', 'skills', 'experience', 'certifications', 'studies'] as const
type SectionId = (typeof sectionIds)[number]

// Attiva la sezione quando il suo inizio arriva poco sotto il centro della finestra.
const activeSectionViewportRatio = 0.55
const scrollTargetOffset = 48

const sectionIcons = {
  introduction: User,
  skills: Sparkles,
  experience: Briefcase,
  certifications: Award,
  studies: GraduationCap,
} as const

export function SideNavigation() {
  const [activeSection, setActiveSection] = useState<SectionId>('introduction')
  const { t } = useTranslation('profile')

  const sections = sectionIds.map((id) => ({ id, label: t(`sections.${id}`) }))

  useEffect(() => {
    const handleScroll = () => {
      const visibleSections = sectionIds.flatMap((id) => {
        const element = document.getElementById(id)
        return element ? [{ id, top: element.getBoundingClientRect().top }] : []
      })
      if (!visibleSections.length) return

      // L'ultima sezione può essere troppo corta per arrivare alla soglia in alto.
      const atPageEnd = window.scrollY > 0 &&
        Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight
      if (atPageEnd) {
        setActiveSection(visibleSections[visibleSections.length - 1].id)
        return
      }

      const activeSectionThreshold = window.innerHeight * activeSectionViewportRatio
      let currentSection = visibleSections[0].id
      for (const section of visibleSections) {
        if (section.top <= activeSectionThreshold) {
          currentSection = section.id
        }
      }
      setActiveSection(currentSection)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  const scrollToSection = (id: SectionId) => {
    const element = document.getElementById(id)
    if (element) {
      const offsetTop = window.scrollY + element.getBoundingClientRect().top - scrollTargetOffset
      window.scrollTo({ top: offsetTop, behavior: 'smooth' })
    }
  }

  return (
    <>
      <nav className="hidden lg:fixed lg:left-8 lg:top-1/2 lg:-translate-y-1/2 lg:flex lg:flex-col lg:max-w-[240px] z-40">
        <div className="relative flex flex-col">
          {/* Rail glass ultra-minimal */}
          <div className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-gradient-to-b from-border/30 via-border/20 to-transparent backdrop-blur-sm" />
          {/* Indicatore attivo con sfumatura ai bordi */}
          <div
            className="absolute left-0 w-1 rounded-full bg-gradient-to-b from-transparent via-primary/80 to-transparent shadow-[0_0_10px_hsl(var(--primary)/0.50)] transition-all duration-500 ease-out"
            style={{
              top: `${sections.findIndex((s) => s.id === activeSection) * 56 - 8}px`,
              height: '72px',
            }}
          />
          {sections.map((section) => {
            const isActive = activeSection === section.id
            return (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'relative text-left text-md transition-all duration-300 pl-6 pr-3 py-4 group h-[56px] flex items-center cursor-pointer',
                  isActive ? 'text-primary' : 'text-muted-foreground/70 hover:text-foreground',
                )}
              >
                <span
                  className={cn(
                    'absolute left-0 top-1/2 -translate-y-1/2 rounded-full transition-all duration-300',
                    isActive
                      ? 'w-1 h-1 bg-primary shadow-[0_0_8px_hsl(var(--primary)/0.7)]'
                      : 'w-1 h-1 bg-transparent group-hover:bg-foreground/40',
                  )}
                />
                <span className={cn('relative transition-all duration-300 truncate', isActive && 'font-medium tracking-tight')}>
                  {section.label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      <nav className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
        <div className="relative flex items-center gap-1 px-2 py-2 bg-background/40 backdrop-blur-sm border border-border/40 rounded-2xl">
          {sections.map((section) => {
            const isActive = activeSection === section.id
            const Icon = sectionIcons[section.id]
            return (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'relative p-2.5 rounded-xl transition-colors cursor-pointer',
                  isActive 
                    ? 'bg-primary/10 text-primary border border-primary/40' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/50 border border-transparent',
                )}
                aria-label={section.label}
              >
                <Icon className="w-5 h-5" strokeWidth={2} />
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}

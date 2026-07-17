'use client';

import { motion } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, ArrowDown, Flag, Users } from 'lucide-react';

const events = [
  {
    year: 'c. 1820',
    title: 'Origins in Attari',
    description: 'The earliest recorded ancestors resided in Attari, District Amritsar during the period of Sikh rule. They were heavily involved in local agriculture and community leadership.',
    icon: MapPin,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
  {
    year: 'Late 19th Century',
    title: 'Migration Westward',
    description: 'Due to changing political and economic landscapes, the forefathers began migrating westward, seeking new agricultural lands.',
    icon: ArrowDown,
    color: 'text-secondary',
    bg: 'bg-secondary/20'
  },
  {
    year: 'c. 1880',
    title: 'Settlement in Gujrat',
    description: 'The family firmly established its roots in Gujrat, Punjab. They acquired new estates and became a prominent part of the local community.',
    icon: Flag,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
  {
    year: 'Mid 20th Century',
    title: 'Diversification & Education',
    description: 'The 3rd and 4th generations began moving beyond agriculture, pursuing higher education and entering civil service and business sectors.',
    icon: Users,
    color: 'text-accent',
    bg: 'bg-accent/20'
  }
];

export default function TimelinePage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-16">
        <h1 className="font-serif text-4xl font-bold text-primary mb-4">Family Timeline</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Tracing the journey and major historical milestones of our ancestors.
        </p>
      </div>

      <div className="relative border-l-2 border-primary/20 ml-4 md:ml-1/2 md:left-1/2 md:-translate-x-1/2 space-y-12">
        {events.map((event, index) => {
          const Icon = event.icon;
          // Alternate sides for desktop
          const isEven = index % 2 === 0;
          
          return (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative flex items-center ${isEven ? 'md:flex-row-reverse' : ''}`}
            >
              {/* Center Dot */}
              <div className={`absolute left-[-9px] md:left-1/2 md:-translate-x-1/2 w-4 h-4 rounded-full border-4 border-background ${event.bg} z-10`} />
              
              <div className={`ml-8 md:ml-0 md:w-1/2 ${isEven ? 'md:pl-12' : 'md:pr-12 md:text-right'}`}>
                <Card className="border-border/50 hover:border-primary/30 transition-colors shadow-sm">
                  <CardContent className="p-6">
                    <div className={`flex items-center gap-3 mb-2 ${isEven ? '' : 'md:justify-end'}`}>
                      <div className={`p-2 rounded-full ${event.bg} ${event.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-mono text-sm font-semibold text-secondary">{event.year}</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-primary mb-2">{event.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {event.description}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

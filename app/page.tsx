import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookOpen, Users, Clock, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative flex-1 flex items-center justify-center overflow-hidden py-20 lg:py-32">
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(var(--color-heritage-brown) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        
        <div className="container px-4 md:px-6 relative z-10 flex flex-col items-center text-center space-y-8">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm text-primary mb-4">
            <span className="flex h-2 w-2 rounded-full bg-secondary mr-2"></span>
            A Digital Family Archive
          </div>
          
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif font-bold tracking-tight text-primary max-w-4xl">
            Gill Family Heritage Tree
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Preserving the history of our ancestors for future generations.
          </p>

          <div className="bg-card/50 backdrop-blur-sm border shadow-sm rounded-2xl p-6 md:p-10 max-w-3xl mt-8 mx-auto relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-background px-4">
              <BookOpen className="h-6 w-6 text-secondary" />
            </div>
            <p className="font-serif text-lg md:text-xl leading-relaxed text-foreground italic">
              &quot;According to information passed down by our elders, Attari, District Amritsar, located near the present-day Pakistan-India border, was once associated with the ancestral lands of this family. During the period of Sikh rule, our forefathers migrated from there and later settled in Gujrat, Punjab, where the family continued to grow and flourish.&quot;
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-8">
            <Link href="/tree">
              <Button size="lg" className="w-full sm:w-auto text-base gap-2 bg-primary hover:bg-primary/90 text-primary-foreground">
                <Users className="h-5 w-5" />
                Explore the Tree
              </Button>
            </Link>
            <Link href="/timeline">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base gap-2 border-primary text-primary hover:bg-primary/5">
                <Clock className="h-5 w-5" />
                View Timeline
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-primary/5 border-t">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-2xl border shadow-sm">
              <div className="h-12 w-12 rounded-full bg-secondary/20 flex items-center justify-center mb-4 text-secondary">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-2 text-primary">Discover Relatives</h3>
              <p className="text-muted-foreground">Navigate through generations and explore the branches that make up our family.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-2xl border shadow-sm">
              <div className="h-12 w-12 rounded-full bg-secondary/20 flex items-center justify-center mb-4 text-secondary">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-2 text-primary">Read Biographies</h3>
              <p className="text-muted-foreground">Learn about the lives, achievements, and journeys of our ancestors.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 bg-background rounded-2xl border shadow-sm">
              <div className="h-12 w-12 rounded-full bg-secondary/20 flex items-center justify-center mb-4 text-secondary">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-2 text-primary">Trace History</h3>
              <p className="text-muted-foreground">Follow the timeline of our family&apos;s migration and historical milestones.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t py-8 bg-background">
        <div className="container px-4 md:px-6 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Gill Family Heritage. Preserved for future generations.</p>
          <Link href="/contact" className="hover:text-primary transition-colors flex items-center gap-1 mt-4 md:mt-0">
            Help preserve our history <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </footer>
    </div>
  );
}

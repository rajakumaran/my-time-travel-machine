import { Component, ChangeDetectionStrategy, signal, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from './services/gemini.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule],
})
export class AppComponent implements OnDestroy {
  private geminiService = inject(GeminiService);
  private sanitizer = inject(DomSanitizer);

  isLoading = signal<boolean>(false);
  videoUrl = signal<SafeUrl | null>(null);
  errorMessage = signal<string | null>(null);
  currentYear = signal(new Date().getFullYear());

  loadingMessages = signal<string[]>([
    'Consulting the royal cartographer...',
    'Gathering sounds of the medieval market...',
    'Rendering 15th-century architecture...',
    'Weaving the Bayeux Tapestry... digitally.',
    'Polishing the knight\'s armor...',
    'The past is coming into focus...',
    'Unloading wares from a merchant\'s cog...',
    'Lighting the castle torches...',
  ]);
  currentLoadingMessage = signal<string>('');
  private messageInterval: any;

  ngOnDestroy() {
    if (this.messageInterval) {
      clearInterval(this.messageInterval);
    }
  }

  startLoadingMessages() {
    this.currentLoadingMessage.set(this.loadingMessages()[0]);
    let index = 1;
    this.messageInterval = setInterval(() => {
      this.currentLoadingMessage.set(this.loadingMessages()[index % this.loadingMessages().length]);
      index++;
    }, 4000);
  }

  stopLoadingMessages() {
    if (this.messageInterval) {
      clearInterval(this.messageInterval);
      this.messageInterval = null;
    }
  }

  async generateScene(): Promise<void> {
    this.isLoading.set(true);
    this.videoUrl.set(null);
    this.errorMessage.set(null);
    this.startLoadingMessages();

    try {
      const prompt = `Create a high-resolution, cinematic, ultra-realistic video that simulates an aerial drone feed flying over the 15th-century English countryside just outside London. The video must have a peaceful, pastoral feel, capturing the natural beauty and quiet rural life of the period. It should have a gentle, continuous narrative flow and a prominent, atmospheric soundtrack.

**Sound Design (Crucial):** The video MUST have a clear, high-quality soundtrack. The score should be gentle and melodic, featuring authentic 15th-century European instruments like the recorder, lute, and harp. This music must be dynamically mixed with a rich tapestry of diegetic sounds: the chirping of birds, the gentle bleating of sheep, the rustle of wind in the trees, and the soft flow of the River Thames. The clamor of the city should be absent, replaced by tranquility.

---
**Scene: The Fields of London**

The video begins with a sweeping, majestic "drone" shot at sunrise, flying low over a misty, dew-covered meadow. Rolling green hills stretch into the distance.

The camera glides over a small, thatched-roof hamlet with smoke gently curling from a chimney. We see a dirt path where a lone farmer guides a cart pulled by an ox. The drone follows the path as it meanders through fields where sheep are grazing peacefully, tended by a shepherd.

The drone then turns and begins to follow the gentle curve of a wide, placid river (the River Thames). The banks are lined with willow trees, and a small wooden fishing boat is visible on the water. The camera stays low, capturing the reflections on the river's surface.

As the drone continues to follow the river, the massive, stone-walled silhouette of London appears in the far distance, partially shrouded in the morning mist. The Tower of London and the spire of old St. Paul's Cathedral are just visible against the pale sky. The camera does not enter the city but lingers on this view from the peaceful countryside.

The final shot has the drone slowly ascending, pulling back to reveal the vast expanse of the green countryside with the distant city as a small, contained element on the horizon. The music swells gently and then fades out to the sound of birdsong.
---`;
      
      const objectUrl = await this.geminiService.generateMarketVideo(prompt);
      this.videoUrl.set(this.sanitizer.bypassSecurityTrustUrl(objectUrl));
    } catch (error) {
      console.error('Error generating video:', error);
      this.errorMessage.set('The time portal malfunctioned. Could not reach the 15th century. Please try again.');
    } finally {
      this.isLoading.set(false);
      this.stopLoadingMessages();
    }
  }
  
  reset(): void {
    this.videoUrl.set(null);
    this.errorMessage.set(null);
    this.isLoading.set(false);
  }
}
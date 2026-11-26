import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EditorialStoryComponent } from './editorial-story.component';

describe('EditorialStoryComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditorialStoryComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('navigates 3 chapters and opens/closes monograph modal', () => {
    const fixture = TestBed.createComponent(EditorialStoryComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    expect(comp.chapters.length).toBe(3);
    expect(comp.activeStep()).toBe(0);

    comp.nextStep();
    expect(comp.activeStep()).toBe(1);

    comp.openMonograph(comp.chapters[1]);
    expect(comp.selectedMonograph()?.id).toBe('kitchen');

    comp.closeMonograph();
    expect(comp.selectedMonograph()).toBeNull();
  });
});

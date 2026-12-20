import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Clock } from './clock';

const at = (time: string) => new Date(`2026-03-28T${time}`);

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let page: HTMLElement;

  const button = (name: string) =>
    [...page.querySelectorAll('button')].find(
      (item) => (item.getAttribute('aria-label') ?? item.textContent ?? '').trim() === name,
    )!;
  const click = async (name: string) => {
    button(name).click();
    await fixture.whenStable();
  };
  const type = (selector: string, value: string) => {
    const input = page.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const addTask = async (text: string, time = '', isReminder = false) => {
    type('.new input', text);
    type('.new [type=time]', time);
    await fixture.whenStable();
    if (isReminder) page.querySelector<HTMLInputElement>('.new [type=checkbox]')!.click();
    await fixture.whenStable();
    await click('Add task');
  };
  const list = () =>
    [...page.querySelectorAll('main li')].map((item) =>
      item.classList.contains('now') ? 'NOW' : item.querySelector('.text')!.textContent,
    );
  const setTime = async (time: string) => {
    TestBed.inject(Clock).now.set(at(time));
    await fixture.whenStable();
  };
  const start = async () => {
    TestBed.resetTestingModule();
    TestBed.inject(Clock).now.set(at('12:00'));
    fixture = TestBed.createComponent(App);
    page = fixture.nativeElement;
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    await start();
  });

  it('puts tasks of today before and after the current time', async () => {
    await addTask('Dinner', '19:00');
    await addTask('Breakfast', '08:00');
    expect(list()).toEqual(['Breakfast', 'NOW', 'Dinner']);
    await setTime('20:00');
    expect(list()).toEqual(['Breakfast', 'Dinner', 'NOW']);
  });

  it('keeps tasks after a reload', async () => {
    await addTask('Dinner');
    await start();
    expect(list()).toContain('Dinner');
  });

  it('brings back a deleted task', async () => {
    await addTask('Dinner');
    await click('Delete Dinner');
    expect(list()).not.toContain('Dinner');
    await click('Undo');
    expect(list()).toContain('Dinner');
  });

  it('edits a task', async () => {
    await addTask('Dinner');
    await click('Edit Dinner');
    type('.editor input', 'Lunch');
    await fixture.whenStable();
    await click('Save');
    expect(list()).toEqual(['Lunch', 'NOW']);
  });

  it('does not add a task without text', async () => {
    type('.new input', '   ');
    await fixture.whenStable();
    expect(button('Add task').disabled).toBe(true);
  });

  it('reminds once, when the task is due', async () => {
    await addTask('Dinner', '19:00', true);
    expect(page.querySelector('.toast')).toBeNull();
    await setTime('19:00');
    expect(page.querySelector('.toast')!.textContent).toContain('Due now: Dinner');
    await click('Close');
    await setTime('19:01');
    expect(page.querySelector('.toast')).toBeNull();
  });
});

import { trackFor, type Track } from "@/modules/roadmap/track";
import type { StoryboardProvider } from "./types";

/** SAMPLE CONTENT. Each track has four moments: arrival, work, people, evening. */
const SCENES: Record<Track, [title: string, narration: string][]> = {
  business: [
    ["Early light", "It’s early. The street is quiet, and the lights inside are yours."],
    ["The work", "Your hands know what to do now. They didn’t always."],
    ["Someone comes back", "She came last week too. This time she brought a friend."],
    ["Closing time", "You turn off the lights and look back once from across the street."],
  ],
  role: [
    ["The first morning", "A new stop, a new street. You get off with everyone else."],
    ["The work", "This is the part you used to do after hours. Now it’s the job."],
    ["Your turn to speak", "They ask what you think, and you already know."],
    ["Late window", "You stay a few minutes longer because you want to."],
  ],
  lifestyle: [
    ["The first day", "Nothing is unpacked. You sit on the floor and don’t mind at all."],
    ["An ordinary morning", "No rush. The coffee is still warm when you finish the page."],
    ["A full table", "Someone tells the story again, and everybody lets them."],
    ["Coming home", "You see the porch from the road and slow down a little."],
  ],
  travel: [
    ["Leaving", "The last familiar station slides past. You stop checking your phone."],
    ["The high point", "You stand there longer than you planned to."],
    ["Open water", "There’s wind, there’s light, and nobody asks what time it is."],
    ["The fire", "You’ll tell this part of the story more than any other."],
  ],
  skill: [
    ["Again", "The same page, the same lamp. Tonight it goes a little easier."],
    ["Deeper", "You came to look up one thing. That was two hours ago."],
    ["Without thinking", "Your hand gets there before you do."],
    ["In front of people", "The room goes quiet, and you begin."],
  ],
  project: [
    ["The first page", "It’s rough, and it’s real. It wasn’t there this morning."],
    ["Making", "You lose an hour, and then another one."],
    ["It grows", "One day you walk in and it looks like what you had in mind."],
    ["Out in the world", "Two strangers stop in front of it and stay."],
  ],
  other: [
    ["First light", "You’re already up. Today you didn’t need the alarm."],
    ["The road there", "It was longer than you thought, and you kept going."],
    ["The door", "It was open for some time before you noticed."],
    ["Here", "You came to see what it looked like. It looks like this."],
  ],
};

export const mockStoryboardProvider: StoryboardProvider = {
  id: "mock",
  async generate(brief) {
    const track = trackFor(brief);
    return SCENES[track].map(([title, narration], i) => ({
      id: `${track}-${i + 1}`,
      title,
      narration,
      imagePrompt: `Cinematic still. Goal: ${brief.title}. Moment: ${title}. ${narration}`,
    }));
  },
};

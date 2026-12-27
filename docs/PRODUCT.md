# Product

Dream (working title) turns a personal ambition into a picture you can look at and a plan you can follow.

**See it. Plan it. Build it.**

## What it is, and what it isn't

Dream shows one possible outcome of a goal and the practical steps toward it. The picture brings people in. The plan is why they stay.

It is not manifestation, fortune-telling, astrology or life coaching. It never presents an imagined outcome as a prediction, and it never guarantees a result.

## Who it's for

Anyone with a goal they keep postponing. Global, English first, on a phone first. A web app now; native apps may follow.

Goal categories: Career and Business, Financial and Lifestyle, Travel and Adventure, Skills and Education, Personal Projects, Other Dreams.

## The journey

| Step | Screen | What happens |
| --- | --- | --- |
| Arrive | `/` | The idea in one screen, a finished example, saved dreams |
| Dream | `/start` | One sentence in the user's own words, plus a category guess they can correct |
| Discover | `/discover` | 9 to 11 short questions that depend on earlier answers |
| Photo | `/photo` | Optional. Skipping is as easy as adding one |
| Create | `/creating` | The picture finishes coming into focus |
| Visualize | `/vision` | Four full-screen moments, then the moment the user described |
| Blueprint | `/blueprint` | First three steps, timing check, milestones, resources, obstacles, alternatives |
| Dream Cinema | `/cinema` | A film of about 35 to 40 seconds that ends on the first step |

## Design principles

1. **The picture comes into focus.** It starts as a blurred slit of light and opens as the user answers. This is the product's one signature effect, so nothing else competes with it.
2. **Two rooms.** Seeing happens in the dark, like a cinema. Planning happens with the lights up. The change of room marks the change from imagining to doing.
3. **One thing per screen.** No dashboard, no chat window, and few boxes.
4. **The user's words come first.** Their sentence becomes the title, and their imagined moment appears in the film.
5. **The film ends on something real.** Its last line is the user's first step.

Type is Ysabeau for display and Hanken Grotesk for reading. Colours are night petrol, daylight grey-blue and one sun accent. All tokens are in `src/app/globals.css`.

## Honesty rules

These apply to interface copy now and to AI output later.

- Say "could", never "will", about outcomes.
- Say so when a timeline is too tight for the hours available.
- Label sample or generated content as what it is.
- Point to qualified people for money, health and legal matters.
- Meet signs of crisis with support, never with a film.

## What Phase 1 personalises

There is no AI yet. Images are stock photographs and the plan comes from hand-written templates. These parts do respond to the user:

- which questions are asked
- the title and quotes
- the set of images and the template (seven tracks)
- milestone dates
- the timing check
- "Where you are today"
- the obstacles section
- the first steps, for people who have already started or who stopped before

A goal that sits far from its category's template will get a generic plan. A user who wants to be a nurse and one who wants to be a pilot get the same milestones. Judge the format in this phase, not the advice.

## Open questions for the founder

1. **Name.** "Dream" is hard to trademark and hard to search for. It is set in one file, `src/config/brand.ts`.
2. **What is free?** Suggested starting point: one Vision and Blueprint free, film export paid.
3. **Minimum age.** Photos and personal goals make this a privacy matter as well as a product one.
4. **Coming back.** Ticking off steps is the only reason to return today. Would email reminders or a monthly check-in suit the brand?
5. **Sharing.** A film is easy to share and goals are private. What should a shared film reveal?
6. **Difficult goals.** What should Dream do with goals about weight, medical outcomes, another specific person, or something illegal?

# Which build of Hifth carries which feature?

*Written by `scripts/build-features.mjs` from the switches themselves. Don't edit it by hand: change the table in that file and run `make builds-page`.*

There is one app and three builds of it. The mus'haf pages, the look-alike verses, bookmarks, notes,
marks and the record of what a reader opened are in every one.

```mermaid
flowchart LR
  app["One app:<br/>pages, look-alikes, notes,<br/>marks, bookmarks, record"]
  app --> website["<b>The website</b><br/>adds: Listening to the recitation,<br/>Tajweed colours"]
  app --> store["<b>The App Store app</b><br/>adds: nothing more"]
  app --> pitch["<b>The private demo</b><br/>adds: Listening to the recitation,<br/>Tajweed colours,<br/>The commentary's drawer,<br/>The Study Quran's own notes, and the sample library,<br/>'This verse is explained in this book'"]
```

| Feature | The website | The App Store app | The private demo | Why a build goes without it |
| --- | :---: | :---: | :---: | --- |
| Listening to the recitation | ✓ | – | ✓ | The audio's terms allow personal use only, so a store app needs its owner's written yes. |
| Tajweed colours | ✓ | – | ✓ | Their data's terms clash with Apple's, so a store app needs the author's written yes. |
| The commentary's drawer | – | – | ✓ | There is no commentary we may show the public yet. |
| The Study Quran's own notes, and the sample library | – | – | ✓ | The book belongs to its publisher. It is shown to them and to nobody else. |
| A commentary fetched from Quran.com | – | – | – | No commentary service has been chosen. |
| "This verse is explained in this book" | – | – | ✓ | No reference has been checked by a person yet. The demo shows a made-up sample. |
| The "same root" panel | – | – | – | Its table of word roots waits to be checked by a person. |
| Sending mistakes to a teacher | – | – | – | It sends a reader's record to someone, so it waits for the owner's yes. |
| The developer's page | – | – | – | It is a tool for building the app, only on the laptop it is built on. |

## Who gets each build?

- **The website:** anyone, at hifth.app.
- **The App Store app:** anyone, once it is uploaded.
- **The private demo:** only The Study Quran's team, shown in a room.

## Is a left-out feature really gone, or only hidden?

Gone. Each time a build is made, a check reads the finished files. It fails if a left-out feature's
code or data is in them, and it also fails if a feature that should be there is not.

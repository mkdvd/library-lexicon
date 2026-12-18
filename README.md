# Proposal: `community.lexicon.library.item`, a shared media library record

A draft lexicon for a shared record of what people read, play, watch, and
listen to. Started by Postgame (games) in December 2026, for discussion with
other ATProto media apps and the Lexicon Community.

- Schemas: [`community.lexicon.library.item`](community/lexicon/library/item.json),
  [`community.lexicon.library.defs`](community/lexicon/library/defs.json)
- Examples: [`examples/`](examples/)
- How to take part: [CONTRIBUTING.md](CONTRIBUTING.md). Open questions are
  filed as issues; comment there or open a pull request.

## The problem

Several ATProto apps track what people read, play, and watch: Bookhive (books),
Popfeed (books, films, TV, games, and more), Postgame (games), and others. Each
one stores "I'm reading this" or "I finished this" in its own namespace, with
its own status words. So your reading list on one app is invisible to the
next, and every new app has to learn every older app's format before it can
show anything.

The records are already close to each other:

| | Bookhive `buzz.bookhive.book` | Popfeed `social.popfeed.feed.listItem` | Postgame `at.postgame.game` |
|---|---|---|---|
| Status | `wantToRead`, `reading`, `finished`, `abandoned` (tokens) | `#backlog`, `#in_progress`, `#finished`, `#abandoned` on each item, plus the list's `listType` | `wishlisted`, `backlogged`, `playing`, `played` (+ how it ended) |
| Rating | `stars` 1–10 | `rating` | `rating` 1–10 |
| Dates | `startedAt`, `finishedAt` | `startedAt`, `completedAt` | `startedAt`, `finishedAt` |
| Progress | `bookProgress` (percent, pages, chapters) | `bookProgress`, `watchedEpisodes` (season and episode) | none |
| Rereads | `previousReads[]` | `isRevisit` | one entry per game |
| Ownership | `owned` | none | `owned` |
| Identity | `hiveId`, `identifiers` (ISBN, Goodreads), catalog `hiveBookUri` | `creativeWorkType` (closed enum) + `identifiers` (IMDb, ISBN, ASIN, IGDB, Steam, `hiveId`…) | IGDB id, Steam id, catalog at-uri |
| Key | TID | TID | TID |

The overlap is most of each record. This proposal is that overlap, made
media-neutral, under `community.lexicon`.

## What already exists

**Popfeed's list item is the nearest thing to a shared record today.** It
already covers many kinds of media, carries a status, IDs, dates, and
progress, and more than one app writes it: Bookhive saves its lists as
`social.popfeed.feed.list` / `listItem` records, and Popfeed's identifiers
include Bookhive's `hiveId`. That's real interop, and this proposal should
learn from it rather than compete with it.

So why not adopt Popfeed's records as they are?

- **Library and lists are mixed together.** A Popfeed list item is a work's
  membership in one list, and status lives on that membership. "Where am I
  with this book" and "this book is on my Best of 2026 list" are different
  facts. When they share a record, a work on three lists has three statuses
  that can disagree.
- **The media types are a closed enum.** `creativeWorkType` is an `enum`, so
  adding podcasts or board games means changing the schema, and older
  validators reject the new value.
- **Identifiers are fixed fields.** Each ID system is its own property
  (`imdbId`, `isbn13`, …), so every new catalog needs a schema change.
- **It's one app's namespace.** Shared records in `social.popfeed.*` change
  when Popfeed changes them. A `community.lexicon` record has a public process,
  which matters more once several apps depend on it.

None of this is a criticism of Popfeed's design for Popfeed. We'd like Popfeed
in the conversation, and the field names here borrow from it where they can.

**The Pentaract is the shared catalog for games.** The Pentaract
([gamesgamesgamesgames.games](https://gamesgamesgamesgames.games),
[lexicons](https://github.com/gamesgamesgamesgamesgames/lexicon)) is the
AppView for the `games.gamesgamesgamesgames.*` lexicons, an open standard
for describing games on ATProto. Cartridge is one app built on it. Where
Popfeed's records are about the person, the Pentaract's are mostly about the
work, so it complements this proposal more than it overlaps:

| Pentaract record | What it is | How it relates to this proposal |
|---|---|---|
| `games.gamesgamesgamesgames.game` | catalog record for a game, with `externalIds` (IGDB, Steam, GOG, Epic, itch.io, PlayStation, Xbox, Nintendo eShop…) | the natural `subject.uri` for a `videoGame`; its `externalIds` map onto `subject.identifiers` |
| `actor.game` | "I own this game on this platform", optionally with signatures from the store that verified it | a richer, verifiable form of `owned`; the library item says where you are with a game, `actor.game` proves you have it |
| `actor.stats` | playtime, last played, achievements from a store | store-synced data this proposal leaves out on purpose (see below); stays in the Pentaract |
| `feed.list` / `feed.listItem` | named game lists; each item points at a list and a game | another starting point for shared lists, and already split from status the way we propose |
| `graph.like` | like of a game record | a likes record that doesn't need a strongRef |

What the Pentaract doesn't have is a play status: wishlisted, playing,
finished, dropped. That's the part this record would add for games, and
we'd want it to sit next to the Pentaract's records cleanly rather than
duplicate them (see questions 2 and 11).

**lexicon.community is already defining books.** It has published
`community.lexicon.media.book.*`: an edition record, shared `defs` (including
the `{issuer, value}` identifier and an `editionRef` other records can point
at), search and resolve endpoints for catalogs, and a `review` record that
carries the rating (1–20, rating-only reviews allowed). Reading status,
progress, and shelves are being worked out in the
[Shelving and Reading Status](https://discourse.atmosphere.community/t/shelving-and-reading-status/1464)
thread, and lists overlap with the user-defined collections proposal linked
from it. This proposal should fit into that work rather than sit beside it:
a book's `subject` is the same thing as their `editionRef`, and most of the
open questions below come up in that thread too.

Other collection-style records, for reference:

- **Semble** (`network.cosmik.collection` / `collectionLink`): collections of
  saved links and notes, with collaborators and a record for each addition,
  a good model if shared lists come later.
- **lexicon.community**: `bookmarks.bookmark` (one saved URL with tags) is the
  closest; there's no list or collection record yet.

## Why a shared record

A shared library record belongs to the person, not to whichever app wrote it.

- **Your library follows you.** Log a book in one app and a game in another,
  and it's one library. Switch apps, use two at once, or outlive an app that
  shuts down, and nothing needs importing.
- **New apps start with data.** A new tracker, recap tool, or recommender can
  show someone's library on day one, without learning every existing app's
  format first.
- **Cross-media views become possible.** "Everything I finished this year"
  across books, games, and films, or a profile showing what you're reading and
  playing, without a separate adapter for each app.
- **Less translation code.** Apps that already read each other's records
  (Postgame reads Popfeed's, Cartridge reads Popfeed reviews) can drop those
  adapters.
- **Better aggregate data for everyone.** Trending, "who's reading this", and
  recommendations can count entries from every app that writes the record, not
  just their own users.
- **Room to build on.** Reviews, lists, and likes can each be a separate record
  that points at the same `subject`, instead of every app reinventing how to
  name a work.

## The record

`community.lexicon.library.item`: one per person per work.

| Field | | |
|---|---|---|
| `subject` | required | the work: `type` (book, videoGame, movie…), `title`, optional catalog `uri`, `identifiers[]` of `{issuer, value}` (the same shape as the published book defs), plus `byline`, `year`, and `coverUrl` for display |
| `status` | required | `#wishlisted`, `#planned`, `#inProgress`, `#paused`, `#finished`, `#abandoned` (open set) |
| `rating` | | integer 1–10, 10 best (half stars × 2, as Bookhive and Postgame already do) |
| `startedAt`, `finishedAt` | | the current or most recent run |
| `progress` | | `unit` (page, chapter, episode, track, minute), `current`, `total`, `percent`, `updatedAt` |
| `owned` | | has a copy; omitted when unknown |
| `history[]` | | earlier runs (rereads, rewatches, replays): `{status, startedAt, finishedAt}` |
| `createdAt` | required | added to the library |
| `statusChangedAt` | | last status change only, so feeds can show "started" and "finished" |

Each status token names its fallback, so an app with fewer states still reads
every record: `wishlisted` reads as `planned`, `paused` reads as
`inProgress`. An app that writes only four states (like Bookhive) loses
nothing.

How existing apps map onto it:

| This proposal | Bookhive | Popfeed | Postgame |
|---|---|---|---|
| `wishlisted` | – | – | `wishlisted` |
| `planned` | `wantToRead` | `#backlog` | `backlogged` |
| `inProgress` | `reading` | `#in_progress` | `playing` |
| `paused` | – | – | `backlogged` + shelved |
| `finished` | `finished` | `#finished` | `played` (completed, mastered, retired) |
| `abandoned` | `abandoned` | `#abandoned` | `played` + abandoned |

### Example: a book

```json
{
  "$type": "community.lexicon.library.item",
  "subject": {
    "type": "book",
    "title": "Piranesi",
    "byline": "Susanna Clarke",
    "year": 2020,
    "identifiers": [
      { "issuer": "isbn13", "value": "9781635575637" },
      { "issuer": "openLibraryWork", "value": "OL20893680W" }
    ]
  },
  "status": "community.lexicon.library.item#inProgress",
  "progress": { "unit": "page", "current": 112, "total": 272, "updatedAt": "2026-12-01T21:40:00Z" },
  "owned": true,
  "startedAt": "2026-11-28T20:00:00Z",
  "createdAt": "2026-10-02T09:12:00Z",
  "statusChangedAt": "2026-11-28T20:00:00Z"
}
```

at `at://<did>/community.lexicon.library.item/isbn13:9781635575637`

### Example: a game, replayed

```json
{
  "$type": "community.lexicon.library.item",
  "subject": {
    "type": "videoGame",
    "title": "The Witcher 3: Wild Hunt",
    "byline": "CD Projekt Red",
    "year": 2015,
    "identifiers": [
      { "issuer": "igdb", "value": "1942" },
      { "issuer": "steam", "value": "292030" }
    ]
  },
  "status": "community.lexicon.library.item#finished",
  "rating": 9,
  "startedAt": "2026-08-02T19:00:00Z",
  "finishedAt": "2026-09-20T22:15:00Z",
  "history": [
    { "status": "community.lexicon.library.item#finished", "startedAt": "2019-01-03T18:00:00Z", "finishedAt": "2019-03-30T23:00:00Z" }
  ],
  "createdAt": "2019-01-03T18:00:00Z",
  "statusChangedAt": "2026-09-20T22:15:00Z"
}
```

at `at://<did>/community.lexicon.library.item/igdb:1942`

## Rules for apps

**Record key.** Two apps writing the same work should land on the same record,
not make two. The key is `<issuer>:<value>` of the work's primary identifier
for its type (`igdb:1942`, `isbn13:9781635575637`, `tmdbMovie:603`), which is
a valid record key and readable in a URI. A work with none of the primary
issuers gets a TID. Keys are best effort: readers MUST cope with two records
for the same work and treat the one with the newest `statusChangedAt` as current.

**Editing.** Read the record, change it, and write it back, keeping fields and
values you don't recognise. Write with `swapRecord`, so that two apps editing at
once get an error instead of silently overwriting each other.

**Removing.** Removing a work from the library deletes the record.

**Starting again.** Push the current run onto `history`, then set the status
back to `inProgress` with a new `startedAt` and no `finishedAt`.

**Identifiers.** Fill every identifier you know, and `title` and `coverUrl`,
so another app can match and draw the item without a lookup.

## Left out on purpose

| | Why |
|---|---|
| Reviews and notes | Longer text with its own replies, likes, and moderation; better as its own record that points at the work or the library item. |
| Lists and shelves | A separate record. Popfeed's `feed.list`, which Bookhive already writes, is the obvious starting point for a follow-up proposal: its list items could point at a `subject` or a library item instead of carrying their own status. The Pentaract's `feed.list` / `feed.listItem` already keep lists apart from status, for games. |
| Likes / favourites | `community.lexicon.interaction.like` exists, but takes a strongRef, so it can only like works that have a catalog record. For games, the Pentaract's `graph.like` already covers this. |
| Media-specific detail | e.g. Postgame's "mastered" and "retired" endings, or a game being "ongoing" with no finish line. These stay in each app's own namespace (see question 5). |
| Playtime, achievements, store ownership | Synced data from stores, not something a person states. For games, the Pentaract's `actor.stats` and `actor.game` already hold it, with store signatures. |

## Open questions

1. **Is `wishlisted` worth keeping apart from `planned`?** Games and physical
   books have a real "want to buy" versus "have it, haven't started". Bookhive
   and Popfeed don't make the split. The fallback rule means it costs readers
   nothing, but it's one more state to explain.
2. **Primary identifier per type** (for the record key). Proposed: videoGame →
   `igdb`, movie → `tmdbMovie`, tvShow → `tmdbTv`, album →
   `musicbrainzReleaseGroup`, boardGame → `boardGameGeek`. Books are the hard
   one: ISBNs are per edition, so a paperback and an ebook would get two
   records. `openLibraryWork` is per work but fewer apps have it. Which should
   books use? The shelving thread leans towards status per edition and
   progress per copy, which suggests books key on the edition. And should games key on `igdb`, or on the Pentaract game record,
   which carries IGDB and every store ID at once? We lean towards `igdb`:
   every app that knows the game can work the key out on its own, with no
   lookup, and it stays the same whether or not a catalog has the game yet.
   The Pentaract record still belongs in `subject.uri` when there is one.
3. **One record or one per type?** One `library.item` with `subject.type` keeps
   cross-media apps simple and lets a profile show "everything I finished this
   year". Per-type records (`library.book`, `library.game`) would allow
   type-specific fields. We lean towards one record, but lexicon.community has
   organised books by type (`community.lexicon.media.book.*`). So the choice
   might really be one shared `community.lexicon.media.library.item`, or one
   status record per type (books, games, films) that all share this shape.
4. **Tokens or plain strings for status?** This draft uses tokens, like
   `community.lexicon.calendar.rsvp` and Bookhive. Plain strings (`"finished"`)
   are shorter and are what Postgame writes today; Popfeed sits in between,
   with short local refs (`"#finished"`).
5. **App-specific detail.** Can an app add its own fields to the record (say
   `at.postgame.outcome: "mastered"`), or should it keep them in a separate
   record of its own with the same key? Extra fields are simpler; a separate
   record avoids fields other apps might drop if they don't keep unknown
   fields. We lean towards the separate record, which is how the
   [AT Protocol product guidelines](https://atproto.com/guides/product-guidelines)
   suggest extending a shared record.
6. **Rating here or on a review?** The published book `review` and Popfeed's
   `review` both carry the rating, and allow a rating with no text, while
   this draft puts it on the library item (1–10, where the book review uses
   1–20). One place is better than two. Should the library item drop
   `rating`?
7. **Progress in the same record?** The shelving thread is split: one view
   is that a position synced every few minutes shouldn't rewrite the status,
   the other that separate records can disagree ("20% read" but "want to
   read"). This draft keeps them together, with `swapRecord` for safe writes.
8. **TV progress.** Is `unit: episode` with a `current` count enough, or do
   shows need season and episode, the way Popfeed's `watchedEpisodes` does?
9. **Cover images.** URL only, or also allow a blob (Bookhive stores covers as
   blobs today)?
10. **Start from Popfeed instead?** Would it be better to bring Popfeed's list
   item into `community.lexicon`, split into a library record and a list
   record, than to start from this draft? What would Popfeed and Bookhive
   need for either path to be worth the switch?

11. **How should this fit with the Pentaract?** For games, should the
   library item always set `subject.uri` to a `games.gamesgamesgamesgames.game`
   record when one exists? Should `owned` defer to `actor.game` (a reader
   treats a verified ownership record as `owned: true`)? Should the identifier
   issuers adopt the Pentaract's `externalIds` names (`epicGames`, `itchIo`,
   `playStation`, `xbox`, `nintendoEshop`…) so the two map one-to-one? Or would
   the Pentaract rather host the games status record in its own namespace,
   with this proposal covering other media?

## What we're asking for

- Feedback on the shape, especially from people building book, film, music,
  and gaming apps.
- Discussion on the [atmosphere community forum](https://discourse.atmosphere.community/),
  alongside the books work in the shelving thread. We'd love Bookhive,
  Popfeed, the Pentaract, and anyone else building these apps to weigh in.
- Postgame will read and write this record if it's adopted, moving off
  `at.postgame.game` with a one-time migration.

# gator 🐊

A command-line RSS feed aggregator. Add feeds from around the web, follow the
ones you care about, and read the posts from your terminal.

Built with TypeScript, PostgreSQL and [Drizzle ORM](https://orm.drizzle.team/).

## Requirements

You'll need two things installed before you can run gator:

- **Node.js 22.15.0** — an `.nvmrc` is included, so `nvm use` picks the right
  version if you have [nvm](https://github.com/nvm-sh/nvm).
- **PostgreSQL 15 or newer** — running locally, or anywhere you can reach with a
  connection string.

## Install

```bash
git clone https://github.com/najibyla/gator-ts.git
cd gator-ts
nvm use
npm install
```

## Configure

gator reads its configuration from `~/.gatorconfig.json`. Create that file with
your database connection string:

```json
{
  "db_url": "postgres://user:password@localhost:5432/gator?sslmode=disable"
}
```

The `sslmode=disable` parameter tells the Postgres driver not to attempt TLS
against a local database. Drop it if your database requires an encrypted
connection.

You don't need to add `current_user_name` — gator writes it for you when you
register or log in.

Then create the database and apply the migrations:

```bash
createdb gator
npm run migrate
```

## Usage

Every command is run through `npm run start`:

```bash
npm run start <command> [arguments]
```

### Getting started

Register an account. This creates the user and logs you in:

```bash
npm run start register lane
```

Add a feed. You're subscribed to it automatically:

```bash
npm run start addfeed "Lane's Blog" "https://www.wagslane.dev/index.xml"
```

See what you're following:

```bash
npm run start following
```

### All commands

| Command | Description |
|---------|-------------|
| `register <name>` | Create a user and log in as them |
| `login <name>` | Log in as an existing user |
| `users` | List every user, marking the current one |
| `addfeed <name> <url>` | Add a feed and follow it |
| `feeds` | List every feed and who added it |
| `follow <url>` | Follow a feed someone else added |
| `following` | List the feeds you follow |
| `unfollow <url>` | Stop following a feed |
| `agg` | Fetch and print a feed |
| `reset` | Delete all users and their data |

Commands that act on your account — `addfeed`, `follow`, `following` and
`unfollow` — need you to be logged in first.

> **`reset` deletes every user**, and feeds and follows go with them. It exists
> to make development and testing easier. Don't point it at anything you care
> about.

## Development

```bash
npm run start <command>   # run the CLI
npx tsc --noEmit          # type-check
npm run generate          # generate a migration from the schema
npm run migrate           # apply pending migrations
```

The schema lives in `src/lib/db/schema.ts`. Change it, run `npm run generate` to
produce a migration, then `npm run migrate` to apply it.

## How it works

Feeds have a creator, but any user can follow any feed. That many-to-many
relationship lives in a `feed_follows` join table — creating a row means
following a feed, deleting it means unfollowing. Feed URLs are unique, so the
same feed is never stored twice no matter how many people add it.

## Credits

Built by following Boot.dev's
[Build a Blog Aggregator in TypeScript](https://www.boot.dev/courses/build-blog-aggregator-typescript)
course.

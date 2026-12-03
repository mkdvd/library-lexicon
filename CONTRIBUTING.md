# Contributing

This is a draft, and changing it is the point. Comments and pull requests are
welcome from anyone, whether or not you build a media app.

- **Questions and ideas:** open an issue, or comment on one of the open
  questions already filed.
- **Changes to the schema:** open a pull request that edits
  `community/lexicon/library/*.json`. If the change affects a record, update
  or add an example in `examples/` as well.
- **Your app's records:** an example of how your app's data would map onto
  this record is one of the most useful things you can add. Put it in
  `examples/` and say which app it comes from.

## Checking your change

```bash
npm install
npm run validate
```

This checks that the schemas parse and that every example in `examples/` is a
valid record, using `@atproto/lexicon`, the same validator a PDS uses. CI runs
it on every pull request.

## Where this is headed

The layout matches
[lexicon-community/lexicon](https://github.com/lexicon-community/lexicon), so
that once there's agreement, the schemas can be proposed there as a pull
request through the Lexicon Community's working group process.

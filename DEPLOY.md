# Deploy the Arcade

[GitHub Pages](https://tennesseekaplan.github.io/Arcade/) publishes the repository root from `main`. The published files include the static games and Bobby’s checked-in Godot export.

## Before merging

1. Run the [local preview](README.md#preview-locally) from the repository root.
2. Open the changed game through the Arcade homepage. Check its controls, sound activation where applicable, reload behavior, and Back to Arcade. For shared browser changes, compare Desperados start, reload, and return navigation before and after, then test another game that uses the changed code.
3. If Coastal Pass needs a new export, follow [Bobby’s build instructions](legend-of-bobby/README.md#reproduce-the-coastal-pass-build) and run its [desktop and touch smoke tests](legend-of-bobby/README.md#browser-smoke-tests). Include the updated export files in the release. Test Sandbox Beta if the Godot runtime changes since both previews use it.
4. Check that the change keeps existing game links working and that new assets resolve under `/Arcade/`.

## Publish

Merge the reviewed release into `main`. In the repository’s **Actions** tab, check the Pages build and deployment for that commit. Wait for the deployment to succeed.

If you have the GitHub CLI configured for this repository, you can also check the latest Pages build:

```sh
gh api repos/TennesseeKaplan/Arcade/pages/builds/latest --jq '{status,commit}'
```

Compare the reported commit with the intended release and look for `built`. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Verify it’s live

1. Start from the [public Arcade homepage](https://tennesseekaplan.github.io/Arcade/) and follow the normal game link.
2. Confirm the expected build ID or visible change and try the flow affected by the release. For changes to assets or separate scripts, check that the page loads the expected files.
3. If an open tab still shows the old version, reload it or open the normal URL in a private window. If the old version persists there, check the deployed commit again and compare the public HTML and dependent files with the release.

## Roll back

Revert the change through a new pull request. For a merged pull request, use GitHub’s **Revert** action if available. Check that the revert restores the affected game files together, including any generated export files. Merge the revert, wait for Pages to publish, and confirm the restored behavior through the normal Arcade link. [GitHub guide to reverting a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/reverting-a-pull-request)

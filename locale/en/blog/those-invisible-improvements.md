# Those invisible improvements…

:imprint{published='2026-03-01' :authors='["@andrea"]'}

![A 3D render of an iceberg. Above water labelled “new features”, below water: “keeping things running, updating dependencies, CI/CD improvements, monitoring and observability, migrating to standard formats, performance optimisations, tech debt”](/img/en/blog/tech-iceberg.png)
<p style="margin-top: -.75rem"><small class="text-muted">
  3D render by <a href="https://unsplash.com/@simonppt?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">SIMON LEE</a>
  on <a href="https://unsplash.com/photos/a-large-iceberg-floating-in-the-water-qjs2R1lMMcw?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText">Unsplash</a>;
  with background for horizontal orientation infilled by NanoBanana2; text added by us.
</small></p>

:table-of-contents{:toc='toc'}

There’s a concept in software engineering called “[technical debt](https://en.wikipedia.org/wiki/Technical_debt)”.
It describes all of the things that accumulate over time and make your codebase worse, harder to maintain and make changes to.
All the small design decisions that turned out not to fit the future reality, all the little bugs that were never urgent enough to fix,
all the technologies that simply got outdated, or the third-party libraries that ended up having security vulnerabilities discovered etc. etc.

“Paying off” that technical debt is not as exciting as adding new features… But over the last few months, 
our technical team: [Valentyne](/@pixunil), [Benjamin](/@therealbenpai) and [myself](/@andrea),
have put in a lot of effort to make our codebase easier to work with and our toolkit more useful. 
So why not put together a brief summary of those improvements and celebrate them in a little blog post? 😉

## About using AI

Before we begin, though, I think a little disclaimer is warranted. 
Whether we like it or not, the AI revolution is creeping into our lives and into software development… 
While we don’t jump on the hyper-optimistic bandwagon of indiscriminately using generative AI absolutely everywhere, 
pushing AI features on users whether they like it or not, and delegating critical thinking to a probabilistic machine;
while we remain skeptical of all the negative moral, ecological, economic and social impacts of the AI bubble; 
it’s also hard to ignore how impressive of a tool we have at our disposal now. We want to use the opportunity
of running a large project that requires lots of maintenance to experiment with the possibilities
and hopefully push the developments in the software industry in a right direction.

In the past we would mostly use generative AI for “chat” use-cases, like: “I’m too lazy to dig through the documentation, 
can you just tell me how to implement XYZ”. Nowadays, that has extended to use-cases like 
“I’ve refactored file XYZ the way I want the whole codebase to look. Do the same kind of transformations in the remaining 200 files of this kind”. 
We didn’t go down the tretchterous road of just prompting a vibe-coding tool to “go solve the ticket #123 from our kanban board for me” – 
because having a human understand the complex issues, prepare the implementation plan, prepare examples for the LLM to follow,
and split the issue into smaller tasks that can be iterated on and reviewed frequently, not only is providing better results, 
but is also more mindful of the environmental impact of a technology that generally doesn’t give a damn.

Every line of automatically generated code has been thoroughly reviewed by the human developer doing the prompting – 
before still going through our regular code review and testing process by the technical team. 
We want to use the available tech to automate the boring, but necessary, work, while ensuring that our codebase 
remains understood by humans maintaining it – rather than a black box of automatically generated spaghetti code. 
We want the project to remain human-centric, not sloppy.

We’re monitoring the developments in the industry and continue to look for balance between our moral concerns
and trying to run a volunteer-based, after-work, [public source](/license) project, using all the tools available to us.
We’ll stay transparent with our AI use and start working on codifying our AI policy.

## Keeping things running and up-to-date

Let’s start with probably the least exciting, but arguably the *most important* part of running a project: 
making sure that things continue to run smoothly, getting the server back up whenever unexpected issues occur,
and making sure that we’re using the latest versions of tools and libraries.

Of course, we’ve been doing all that continuously since the project started in 2020, and the process is partially automated
thanks to tools like [renovate](https://github.com/renovatebot/renovate) or [heartbeat](https://heartbeat.pronouns.page),
but out of the recent improvements it’s worth calling out in particular:

- upgrading our main framework, [Nuxt]([https://nuxt.com](https://nuxt.com/)), to version 4
- replacing `sass` with `sass-embedded`
- migrating our object storage (avatars, flags, backups) from AWS S3 to Cloudflare R2, which is both cheaper and makes us *a little less* reliable on tech giants (still big tech, though…)
- migrating our Vue component from Options API to more modern and composable [Composition API]([https://vuejs.org/guide/extras/composition-api-faq.html](https://vuejs.org/guide/extras/composition-api-faq.html#why-composition-api))
- (ongoing) migrating our backend server from expressjs to [H3]([https://h3.dev](https://h3.dev/)), which is more performant and better integrated with Nuxt
- cleaning up some dead code (things that we used in the past, thought we might still need at some point, but never actually did)

## Making the tool we use… well, useful

### Linter warnings

Linter is a tool that ensures formatting of our code is consistent, that we clean up unused variables,
and generally that we don’t forget about various small best practices that help us avoid bugs.
It’s a part of our CI pipeline, which means that before any new code actually can get deployed to the server, it needs to pass those checks.

Linter may issue *errors*, which fail the entire pipeline, but they can also print out *warnings* for things that are not that serious.
Those warnings would be very helpful, if it wasn’t for the fact that we’ve accumulated… over 800 of them!
At that point they stop being useful at all. Imagine seeing 823 warnings in the output and thinking:
“huh, it used to be 822 last time, I must have done something wrong in my latest changes; let me scroll through this wall of text in search for the one line that’s new”.

After a lot of cleanup we’re now down to… 0 warnings! Any new issue is now clearly visible.

### Sentry

Sentry is an application that tracks errors that happen while people use our website.
It’s really useful for monitoring and debugging problems – unless, of course, it’s so noisy that it’s hard to find the actual problems
in between third-party scripts adding tens of thousands of irrelevant little failures…

Well, we’ve cleaned (most of) that up. That allowed us to address a bunch of actual issues, including for example
invalid closing of database connections due to how our H3 and expressjs endpoints were interfering with each other.

### Gitlab: vulnerability dashboard, open merge requests, issues board

Similarly, we’ve cleaned up our Gitlab. None of the potential vulnerabilities our tooling has found turned out to be serious.
We’ve triaged and mitigated all of the issues found in our own code, and most of the third-party issues
(although resolving those coming from dependencies is tough, so a few are still open). We’ve also cleaned up
stale merge requests, and reviewed and prioritised open issues in our kanban board.

### Splitting up the CI pipeline

Our Continues Integration pipeline – an automated system that runs a bunch of checks before any new code reaches the server –
used to include a long job called just `checks` that would perform a lot of them.
Recently we've finally spit it up into more granular jobs, so that when a pipeline fails it's immediately obvious
whether the problem is in linter, type checks or unit tests – we don't need to sift through the long output log anymore.
Additionally, that makes our pipelines faster, because multiple checks can now run in parallel.

## Migrating to standard formats

### LinkedText → MessageFormat2 & Markdown

Many of our translation strings aren’t just a simple text – they might include things like *emphasis,* :prose-icon{v='icons'} inline icons,
or [links](https://www.youtube.com/watch?v=E4WlUXrJgy4). We used to use a simple, but non-standard syntax to specify all of that.
Over time, that syntax got less and less simple, while at the same time Unicode has been working on a very cool standard for this kind of thing
called [MessageFormat2]([https://messageformat.unicode.org](https://messageformat.unicode.org/)).
It offers a lot of functionality out of the box (like pluralisation for various languages) and allows for easy extending with custom tags.

Switching to MessageFormat2 was a herculean effort that required going through thousands of translation strings across two dozen language versions –
but it’s worth it, if only because it lowers the barrier of entry to contribute to the project.
If you already know MF2, great! And if you don’t, we have plenty of external documentation to point you to.

Our custom `<LinkedText>` component was also used in many of the crowd-sourced modules in the project, 
like the [Dictionary of Queer Terminology](/terminology) – but without that fact even being communicated anywhere…
MessageFormat2 would be an overkill for that use-case, so we’ve decided to change it to [Markdown](https://www.markdownguide.org/cheat-sheet/) – 
a simple format that many are already familiar with.

### Markdown Components

Speaking of Markdown, and of herculean efforts… Our blogging system was also an amalgamation of years of adding custom components
of internal, undocumented syntax. We’ve already been using *mainly* Markdown for the blog posts, however some of them
required functionality that Markdown simply doesn’t offer.
Check out for example [a report from the latest Polish nonbinary language census](https://zaimki.pl/blog/spis-2025) – 
all of those graphs, foldable sections, alert boxes, and statistics dynamically interpolated directly from the data,
are not things that you can do with just Markdown.

An amazing specification and Nuxt module were created recently: 
[Remark Markdown Components]([https://remark-mdc.nuxt.space/](https://remark-mdc.nuxt.space/#syntax)) – 
they allow for creating all of those custom components that we need, but they accomplish that in an elegant, standardised way.
Migrating all of the 178 blog posts has been quite an effort – but now our code is way nicer, more maintainable, and adding new components became so much simpler!

## Optimisations

### Fix for Safari memory consumption issues

That was a really tough one to debug… Apple really doesn’t make it easy to figure out which part of their render engine
is hogging up so much RAM that some pages (but, weirdly, only some) become slow and unresponsive.

Rather than simply profiling the memory consumption, which wasn’t possible at relevant granularity,
we had to brainstorm all the possible problems with an LLM chat and then disable website features one by one,
trying to pinpoint which one is the root cause. Finally, we found out that the culprit is…
an emoji font loaded in order to make the emojis consistent across operating systems. Other browsers handle that perfectly fine – 
but for Apple devices the only option was to revert to their system emojis.

### Separate server for CI

Whenever we made changes to the codebase, our server would get under heavier load for a few minutes,
because it was busy running all the automated tests that make sure we don’t break stuff.

Recently, we’ve moved that part to a separate machine, so that the main functionality doesn’t get affected,
ultimately making the website more stable.

### Migration to Bun + related refactorings

An improvement that we’ve been very excited about was migrating from NodeJS to Bun – a new, alternative runtime
for server-side JavaScript that promises not just a big performance boost, but also being an all-in-one replacement
for a bunch of other standard tools, like testing suite or bundler.

Unfortunately, after implementing the change, it turned out that the Bun setup wouldn’t work consistently and reliably in various environments.
We’re hoping that future versions will be more stable, so that we can resume the efforts.

But! This doesn’t mean we didn’t get anything out of the attempt. During the implementation of Bun,
we’ve refactored our custom test matchers and restructured our CLI commands to be available in a predictable place
rather than scattered all over the codebase. Those improvements can be included with or without Bun.

> Hello! I am Benjamin (@therealbenpai), but I also go by Oliver too. I have been working on some improvements for the website. I so far have done some small changes behind the scene to make development for the project easier from time to time. I helped make moderation permissions easier to check using enums and adding a Discord linked roles system for our community server.
> 
> Recently, I have been spending a lot of time doing work on the Bun branch as mentioned, and while it certainly was a long process (34 hours + more time debugging and doing research), I am happy to see that at least with my own testing, it worked for me. Sadly though, no one else seems to be able share the same success as I did, but that is okay! Ultimately, what is important is that the groundwork has been laid. Some of the things I spent hours doing will still me made as part of the repository soon!
>
> Our CLI tooling, test optimizations, and CI job changes are amazing things to become part of the code that the website runs off of.
>
> More than any of that, I look forward to all the other changes that will be hopefully made in the code in the near future. I still have more things in the woodworks, such as an improved API system with new clean documentation included.
>
> While the job may take some serious time and dedication, the outcomes make it more than worth it!
>
> Signed,  
> Benjamin/Oliver

### Optimised loading of cards

In the [cards](/@example) we host, users can put their pride flags, among other things.
The page will automatically link them to the corresponding entry in the Queer Terminology Dictionary, if there is one.
But in order to do that, it has to fetch the list of entries to choose from.

That piece of code was mistakenly fetching *the entire dictionary*, even though it actually only needed just the headers.
That’s been optimised now.

### Optimised loading of team member list

The SQL query that we’ve been using to load the [Collective](/team) page has always been terribly slow.
We had mitigated the issue by simply caching the result. However, now we finally addressed the root cause and made the query itself performant.

### Addressing a memory “leak”

Okay, it actually turned out there was no leak… A background process was hogging up way more RAM than it needed,
and whenever the server’s workload increased (as our traffic naturally fluctuates throughout the day), it was looking as if we had a memory leak.

That red herring made it very hard to find the actual root cause – but ultimately we did, freeing up a lot of resources and making the server more stable.

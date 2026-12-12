# Fancy Gradients

A collection of fancy CSS gradients to copy, remix and dance with, and a new
one in the colours of every day.

**See them at [druewilding.com/fancy-gradients](https://www.druewilding.com/fancy-gradients/)**

![A wall of colourful gradients, with the title Fancy Gradients](og-image.png)

- **Today's gradient** comes first, made from the day's colours by
  [daily-color](https://www.druewilding.com/daily-color/). It's different every
  day, and the same for everyone.
- **The collection**, from A to Z: soft blobs of colour, and linear, radial
  and conic gradients, some smooth and some with sharp edges.
- **Copy the CSS** with the button in the corner of the code.
- **Remix** any of them in [Gradient Painter](https://www.druewilding.com/gradient-painter/).
- **Dance** makes the gradient move: the blobs drift, the lines and wheels
  turn. Stop it to keep it where it is, CSS and all.
- **Surprise me** makes a brand new gradient. Keep the ones you like, and the
  ones you paint in Gradient Painter: they're saved in your browser, and
  nowhere else.
- **Full screen**, and the arrow keys to go through them.

Every gradient has its own link, so you can share one, even a surprise.

## Making changes

The page is plain HTML, CSS and JavaScript, styled with
[klods-css](https://www.npmjs.com/package/klods-css), with no build step.

```sh
npm install
npm run dev      # http://localhost:7071
npm run lint     # ESLint, fixing what it can
npm run format   # Prettier
```

The gradients are in `js/gradients.js`. `js/gradient.js`, `js/generate.js`,
`js/site.js` and `css/site.css` are shared with Gradient Painter, so keep the
two copies the same. When the two run on your own computer, the links between
them go to each other's dev server (Gradient Painter is on port 7180).

Releases are made by release-please, and each one is put on GitHub Pages by
the deploy-please workflow.

## Credits

- **fun**: Mathieu Veber.
- **Today's colours**: [daily-color](https://www.druewilding.com/daily-color/).

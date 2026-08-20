# A.G Paving

Website for **A.G Paving** - paving, groundworks, landscape and building contractors,
Aston, West Oxfordshire.

Static site: no build step, no framework, no dependencies. Open `index.html` or serve
the folder with any static host.

## Pages
| File | Purpose |
|---|---|
| `index.html` | Home: hero, services, 3D design, process, work gallery, testimonials, CTA |
| `contact.html` | Contact details plus a four step enquiry wizard |
| `privacy.html` | Privacy policy |

## Files
- `styles.css` - design system, mobile first, breakpoints at 768px and 1024px
- `main.js` - mobile nav, scroll reveals, enquiry wizard
- `images/` - photography with 480w / 800w / 1400w responsive variants

## Contact form
`main.js` posts to `ENDPOINT`, declared at the top of the file. It is intentionally
empty. Paste the Google Apps Script URL there to go live. Until then the form
validates, shows the success state and logs the payload to the console.

```js
const ENDPOINT = '';
```

## Notes
- Phone: 07931 831625 - Email: Sales.agpaving@gmail.com
- Brand green `#6C9B28`, type is Manrope

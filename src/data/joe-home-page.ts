/**
 * A short, made-up HTML home page for Joe's Plumbing, matching his mock-up
 * and his sample findings: 11 images (8 with no description), two "click
 * here" links and one email field with no label. Only tests read it: they
 * run the real screen-reader engine on it to prove Joe's list is what a real
 * audit would show.
 */
export const JOE_HOME_PAGE = `<!doctype html>
<html lang="en">
<head><title>Joe’s Plumbing</title></head>
<body>
  <header>
    <a href="/"><img src="/logo.png" alt="Joe’s Plumbing home"></a>
    <nav aria-label="Main menu">
      <a href="/services">Services</a>
      <a href="/prices">Prices</a>
      <a href="/contact">Contact</a>
    </nav>
  </header>
  <main>
    <h1>Same-day repairs</h1>
    <img src="/IMG_2034.jpg">
    <p>We fix leaks, clogs and water heaters across the county. Free estimates on every job.</p>
    <a href="tel:5550142" class="button">24/7 Emergency</a>
    <a href="/book" class="button">Regular service</a>
    <h2>Family owned since 1998</h2>
    <img src="/IMG_2035.jpg">
    <img src="/IMG_2036.jpg">
    <img src="/team.jpg" alt="Joe and his team outside the shop">
    <p>For our prices, <a href="/prices">click here</a>.</p>
    <h2>Recent jobs</h2>
    <img src="/IMG_2041.jpg">
    <img src="/IMG_2042.jpg">
    <img src="/IMG_2043.jpg">
    <img src="/IMG_2044.jpg">
    <img src="/IMG_2045.jpg">
    <img src="/van.jpg" alt="Joe’s Plumbing van">
    <p>To see more of our work, <a href="/jobs">click here</a>.</p>
    <h2>Get a free estimate</h2>
    <form action="/estimate">
      <input type="email" name="email" placeholder="Email">
      <button>Send</button>
    </form>
  </main>
  <footer>
    <p>Joe’s Plumbing · Weekdays 7–7 · Sundays</p>
  </footer>
</body>
</html>`;

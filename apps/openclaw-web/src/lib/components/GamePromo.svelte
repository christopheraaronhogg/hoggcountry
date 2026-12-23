<script lang="ts">
  import { POSTER_DATA } from '$lib/game-poster-data';
</script>

<section class="game-promo" aria-label="White Blaze Run game">
  <a class="poster" href="/game" aria-label="Play White Blaze Run">
    <img src={POSTER_DATA} alt="Hogg Country's White Blaze Run poster" />
  </a>
  <div class="copy">
    <p class="kicker">New on HoggCountry.com</p>
    <h2>Hogg Country&rsquo;s White Blaze Run</h2>
    <p class="lead">
      Jimmy turned his 2,198-mile Appalachian Trail thru-hike into a free arcade game.
      Hike from Springer to Katahdin, dodge the critters, collect the trail magic, and
      meet the tramily along the way. No sign-up &mdash; just play.
    </p>
    <a class="play" href="/game">Play the game</a>
  </div>
</section>

<style>
  .game-promo {
    display: flex;
    gap: 2rem;
    align-items: center;
    max-width: 1100px;
    margin: 2.5rem auto;
    padding: 1.75rem 2rem;
    background: #fffcf4;
    border: 1px solid #ded3ba;
    border-radius: 24px;
    box-sizing: border-box;
  }
  .poster img {
    display: block;
    width: 210px;
    max-width: 38vw;
    border-radius: 12px;
  }
  .kicker {
    margin: 0 0 0.35rem;
    color: #c98a1a;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    font-size: 0.85rem;
  }
  .copy h2 {
    margin: 0 0 0.6rem;
    color: #172a4a;
    font-size: 2rem;
    line-height: 1.1;
  }
  .lead {
    margin: 0 0 1.1rem;
    color: #2b2b2b;
    font-size: 1.05rem;
    line-height: 1.55;
    max-width: 34rem;
  }
  .play {
    display: inline-block;
    background: #172a4a;
    color: #fff;
    font-weight: 700;
    text-decoration: none;
    padding: 0.7rem 1.6rem;
    border-radius: 999px;
  }
  .play:hover {
    background: #22395f;
  }
  @media (max-width: 640px) {
    .game-promo {
      flex-direction: column;
      text-align: center;
      margin: 1.5rem 1rem;
    }
    .poster img {
      width: 180px;
    }
  }
</style>

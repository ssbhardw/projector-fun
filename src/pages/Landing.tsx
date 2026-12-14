import { appHref } from '../shared/paths'

export function Landing() {
  return (
    <main className="landing">
      <div className="room-scene" aria-hidden="true">
        <div className="sofa" />
        <div className="beam" />
        <div className="screen">
          <div className="screen-ocean">
            <span className="swim-fish" />
            <span className="swim-fish two" />
          </div>
        </div>
      </div>
      <div className="landing-copy">
        <p className="eyebrow">For the big wall and little hands</p>
        <h1>Projector Fun</h1>
        <p className="lede">
          Draw on a tablet. Watch it swim, stomp, or fly across a 150-inch wall — then solve a picture puzzle or build a giant marble run.
        </p>
        <div className="cta-row">
          <a className="chunky cta wall" href={appHref('wall')}>
            Open on Projector Wall
          </a>
          <a className="chunky cta tablet" href={appHref('draw')}>
            Open on Tablet
          </a>
        </div>
        <a className="text-link" href={appHref('demo')}>
          Try split-screen demo
        </a>
        <div className="feature-row">
          <article>
            <h2>Living Worlds</h2>
            <p>Ocean, outer space, and a dinosaur jungle. Drawings become creatures that swim the wall.</p>
          </article>
          <article>
            <h2>Draw-to-Solve</h2>
            <p>Eight picture puzzles. Draw a bridge that really holds, then the wall celebrates.</p>
          </article>
          <article>
            <h2>Marble Run</h2>
            <p>Place ramps and bumpers from the tablet, then drop glowing marbles into the treasure chest.</p>
          </article>
        </div>
      </div>
    </main>
  )
}

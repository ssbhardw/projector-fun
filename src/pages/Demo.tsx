import { appHref } from '../shared/paths'

export function Demo() {
  return (
    <div className="demo-shell">
      <iframe title="Projector wall" src={`${appHref('wall')}?room=DEMO`} data-testid="demo-wall" />
      <iframe title="Tablet" src={`${appHref('draw')}?room=DEMO`} data-testid="demo-draw" />
    </div>
  )
}

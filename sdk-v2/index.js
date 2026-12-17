const valid = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(value)
function requireThat(test, reason) {
  if (!test) throw new Error(reason)
}

/** Each instance owns one independent, deterministic history. */
export function createDemo(config, link) {
  const {id, roles, initial, steps} = structuredClone(config)
  requireThat(valid(id) && valid(initial), 'Invalid scenario')
  requireThat(Array.isArray(roles) && roles.length && roles.every(valid) &&
    new Set(roles).size === roles.length, 'Invalid roles')
  requireThat(Array.isArray(steps) && steps.length > 0, 'Steps required')
  const actions = new Map()
  for (const step of steps) {
    requireThat([step.id,step.from,step.to].every(valid) && roles.includes(step.role)
      && !actions.has(step.id), 'Invalid or duplicate step')
    actions.set(step.id, Object.freeze(step))
  }
  const listeners = new Set()
  let current
  function build(role, events) {
    requireThat(roles.includes(role) && events.length <= 60, 'Invalid role or history length')
    let state = initial
    for (const name of events) {
      const step = actions.get(name)
      requireThat(step && state === step.from, 'Invalid transition')
      state = step.to
    }
    const next = steps.filter(s => s.from === state)
    return Object.freeze({id, role, state, history:Object.freeze([...events]),
      available:Object.freeze(next.filter(s => s.role === role)),
      next:Object.freeze(next)})
  }
  function publish(snapshot) {
    current = snapshot
    for (const fn of [...listeners]) fn()
  }
  function restore(value) {
    requireThat(typeof value === 'string' && value.length <= 3100, 'Invalid snapshot')
    const [version, scenario, role, ...events] = value.split('.')
    requireThat(version === 'v1' && scenario === id, 'Wrong scenario or version')
    publish(build(role,events))
  }
  const reset = () => publish(build(roles[0],[]))
  if (link === undefined) reset()
  else restore(link)
  return Object.freeze({
    read: () => current,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    switchRole(role) { publish(build(role,current.history)) },
    run(name) {
      requireThat(current.available.some(s => s.id === name), 'Action unavailable for this role or state')
      publish(build(current.role,[...current.history,name]))
    },
    backTo(index) {
      requireThat(Number.isInteger(index) && index >= 0 && index <= current.history.length,'Invalid index')
      publish(build(current.role,current.history.slice(0,index)))
    },
    encode: () => ['v1',id,current.role,...current.history].join('.'),
    reset, restore
  })
}

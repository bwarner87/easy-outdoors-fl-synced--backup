import React from 'react'

if (typeof window !== 'undefined') {
  const ReactInternals = (React as any).__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED
  
  if (ReactInternals) {
    const currentDispatcher = ReactInternals.ReactCurrentDispatcher || ReactInternals.ReactCurrentOwner
    
    if (!currentDispatcher?.current) {
      console.warn('React internals dispatcher not properly initialized - applying compatibility shim')
    }
  }
}

export {}

// One good moment in this many asks the store for its review prompt. Nothing
// is stored, so there is no count to keep: the stores' own limits stop it
// bothering anyone, and the chance saves their quota for good moments.
export const reviewPromptOneIn = 50

export const isMomentToAsk = (): boolean =>
  Math.random() < 1 / reviewPromptOneIn

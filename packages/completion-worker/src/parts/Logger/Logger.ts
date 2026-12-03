export const error = (message: unknown): void => {
  // TODO send this to error worker for logging
  console.error(message)
}

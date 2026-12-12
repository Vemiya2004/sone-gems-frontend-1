import type { AuthResponse } from "@/api-client";

export type Challenge = {ticket:string; bootstrap?:boolean; uri?:string; codes?:string[]};
export interface Prompt {
  challenge: Challenge;
  resolve: (value: AuthResponse) => void;
  reject: (err: Error) => void;
}
let show: ((prompt:Prompt) => void) | undefined;

export function registerPrompt(handler: (prompt:Prompt) => void) {
  show = handler;
  return () => { show = undefined; };
}

export function requestFactor(challenge: Challenge): Promise<AuthResponse> {
  return new Promise((resolve,reject) => {
    if (!show) return reject(new Error("Please reload the page and sign in again."));
    show({challenge,resolve,reject});
  });
}

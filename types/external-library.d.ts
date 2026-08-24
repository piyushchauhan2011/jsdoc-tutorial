// Template for describing an untyped npm package.
//
// declare module 'some-library' {
//   export interface ClientOptions {
//     apiKey: string;
//     timeout?: number;
//   }
//
//   export class Client {
//     constructor(options: ClientOptions);
//     send(message: string): Promise<{ id: string; status: string }>;
//   }
// }

export {};

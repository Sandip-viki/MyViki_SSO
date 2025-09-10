/// <reference types="react" />
/// <reference types="react-dom" />

declare namespace React {
  interface FC<P = {}> {
    (props: P): ReactElement | null;
  }
}
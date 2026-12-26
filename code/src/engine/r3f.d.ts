// React 19 type definitions no longer read the global JSX namespace that @react-three/fiber 8 augments: re-declare it for tsc.
import type {ThreeElements} from '@react-three/fiber';
declare module 'react' { namespace JSX { interface IntrinsicElements extends ThreeElements {} } }
declare module 'react/jsx-runtime' { namespace JSX { interface IntrinsicElements extends ThreeElements {} } }

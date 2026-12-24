// SET - "Great Hedge": the Azamgarh kit (engine/kits/india) + the thorn hedge and the salt sacks.
import React from 'react';
import * as THREE from 'three';
import type {} from '@react-three/fiber';
import type {Tod} from '../../engine/look/look';
import {Azamgarh} from '../../engine/kits/india/azamgarh';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'ricksbr/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const HEDGE_Z = -3.3;
/** the thorn hedge: a dense green wall, 2.6 m high, with thorn tips along the top */
const Hedge: React.FC = () => {
  const thorns = Array.from({length: 46}, (_, i) => ({
    x: -40 + (i / 45) * 13.4 + Math.sin(i * 1.7) * 0.15,
    y: 2.6 + Math.sin(i * 2.3) * 0.12,
    z: HEDGE_Z + Math.cos(i * 1.3) * 0.2,
    r: 0.16 + ((i * 37) % 10) / 100,
  }));
  return (
    <group>
      <mesh position={[-33.5, 1.3, HEDGE_Z]}><boxGeometry args={[14.2, 2.6, 0.7]} /><meshStandardMaterial color="#3e6a2c" roughness={0.9} /></mesh>
      {thorns.map((t, i) => (
        <mesh key={i} position={[t.x, t.y, t.z]}><coneGeometry args={[t.r * 0.55, 0.42, 6]} /><meshStandardMaterial color="#5e4a2e" /></mesh>
      ))}
    </group>
  );
};

/** three salt sacks on the bazaar ground (white, slightly lumpy) */
const SaltSacks: React.FC = () => (
  <group position={[-1.3, 0, 5.8]}>
    {[-0.6, 0, 0.6].map((x, i) => (
      <mesh key={i} position={[x, 0.3, 0]}><boxGeometry args={[0.55, 0.6, 0.4]} /><meshStandardMaterial color="#efeee6" roughness={1} /></mesh>
    ))}
  </group>
);

export const SetBefore: React.FC<P> = ({tod}) => (<><Azamgarh tod={tod} /><Hedge /><SaltSacks /></>);
export const SetAfter: React.FC<P> = () => null;

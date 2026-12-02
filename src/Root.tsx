import React from 'react';
import { Composition } from 'remotion';
import { Sheet } from './water/Sheet';
import { WaterLong, WaterProbe, WaterShort } from './water/WaterLong';
import { TOTAL } from './water/timeline';
export const Root: React.FC = () => (
  <>
    <Composition id="Sheet" component={Sheet} durationInFrames={1} fps={30} width={1920} height={1400} />
    <Composition id="WaterLong" component={WaterLong} durationInFrames={TOTAL} fps={30} width={1920} height={1080} />
    <Composition id="WaterProbe" component={WaterProbe} durationInFrames={60} fps={30} width={1920} height={1080} defaultProps={{ probe: [0] }}
      calculateMetadata={({ props }) => ({ durationInFrames: props.probe.length })} />
    <Composition id="WaterShort" component={WaterShort} durationInFrames={60} fps={30} width={1080} height={1920} defaultProps={{ segs: [[0, 60]] as [number, number][] }}
      calculateMetadata={({ props }) => ({ durationInFrames: props.segs.reduce((n, [a, b]) => n + b - a, 0) })} />
  </>
);

import React, {forwardRef} from 'react';
import OSMMap, {OSMMapRef, OSMMapProps} from './OSMMap';

export type MapProvider = 'osm' | 'mapbox';

export interface MapWrapperProps extends OSMMapProps {
  provider?: MapProvider;
}

export type MapWrapperRef = OSMMapRef;

export const MapWrapper = forwardRef<MapWrapperRef, MapWrapperProps>(
  ({provider = 'osm', ...props}, ref) => {
    switch (provider) {
      case 'osm':
      default:
        return <OSMMap ref={ref} {...props} />;
    }
  },
);

MapWrapper.displayName = 'MapWrapper';

export default MapWrapper;

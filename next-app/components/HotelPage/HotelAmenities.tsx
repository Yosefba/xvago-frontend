'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { getAmenityIcon } from '../../utils/amenityIconMapping';

interface AmenityGroup {
  groupName: string;
  features: string[];
}

interface HotelAmenitiesProps {
  amenities: AmenityGroup[];
  amenitiesRef?: React.Ref<HTMLDivElement>;
}

const HotelAmenities: React.FC<HotelAmenitiesProps> = ({ amenities, amenitiesRef }) => {
  if (!amenities || amenities.length === 0) {
    return null;
  }

  return (
    <div ref={amenitiesRef}>
      <Card className="border rounded-none md:rounded-lg transition-shadow duration-300 ease-in-out p-0">
        <CardContent className="p-4 sm:p-6">
          <h2 className="text-2xl font-bold mb-6 tracking-tight">All Amenities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5 md:gap-6">
            {amenities.map((group, groupIndex) => (
              <div key={groupIndex} className="flex flex-col h-full">
                <h6 className="font-bold text-xs mb-4 uppercase tracking-wider">{group.groupName}</h6>
                <div className="flex flex-col gap-2">
                  {group.features.map((feature, featureIndex) => {
                    const Icon = getAmenityIcon(feature);
                    return (
                      <div
                        key={featureIndex}
                        className="flex items-center gap-2 text-muted-foreground text-sm font-medium transition-colors duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] cursor-default hover:text-primary group"
                      >
                        <div className="w-6 h-6 text-primary flex items-center justify-center flex-shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:scale-110">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-medium">{feature}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HotelAmenities;

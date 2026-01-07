import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Location } from '../types';

export const useLocations = () => {
    const [locations, setLocations] = useState<Location[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchLocations = async () => {
        try {
            const { data, error } = await supabase
                .from('locations')
                .select('*')
                .order('name');

            if (error) throw error;

            const mappedLocations: Location[] = (data || []).map((l: any) => ({
                id: l.id,
                name: l.name,
                address: l.address,
                city: l.city,
                state: l.state,
                areaSize: l.area_size
            }));

            setLocations(mappedLocations);
        } catch (error) {
            console.error('Erro ao buscar locais:', error);
        } finally {
            setLoading(false);
        }
    };

    const createLocation = async (loc: Omit<Location, 'id'>) => {
        const { error } = await supabase.from('locations').insert({
            name: loc.name,
            address: loc.address,
            city: loc.city,
            state: loc.state,
            area_size: loc.areaSize
        });
        if (error) throw error;
        fetchLocations();
    };

    const deleteLocation = async (id: string) => {
        const { error } = await supabase.from('locations').delete().eq('id', id);
        if (error) throw error;
        fetchLocations();
    };

    useEffect(() => {
        fetchLocations();
    }, []);

    return { locations, loading, refreshLocations: fetchLocations, createLocation, deleteLocation };
};

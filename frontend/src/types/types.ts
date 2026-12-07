export type Charger = {
    id: number;
    name: string;
    location: string;
};

export type BookedDate = {
    start_time: string;
    end_time: string;
};

export type CleanestWindow = {
    start: string;
    end: string;
    averageCleanEnergy: number;
};

export type Reservation = {
    id: number;
    name: string;
    location: string;
    start_time: string;
    end_time: string;
};

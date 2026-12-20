import { createContext, useContext } from 'react';

// When a child opens a game from an assignment, the assignment id is provided
// here so every score the game records is linked to that assignment.
export const AssignmentContext = createContext<string | null>(null);

export const useCurrentAssignmentId = () => useContext(AssignmentContext);

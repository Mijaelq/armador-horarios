import React from 'react';
import {createRoot} from 'react-dom/client';
import PlannerPage from './app/AcademicPlanner';
import './styles/fonts/figtree.css';
import './styles/main.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><PlannerPage/></React.StrictMode>);

import React from 'react';
import {createRoot} from 'react-dom/client';
import PlannerPage from './app/AcademicPlanner';
import './styles/main.css';
import './styles/modern.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><PlannerPage/></React.StrictMode>);

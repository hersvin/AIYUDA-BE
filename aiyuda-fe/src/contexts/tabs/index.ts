// Hersvin

import { useContext } from 'react';
import { Context as CtxHome } from './Home.context';
import { Context as CtxRequest } from './Request.context';
import { Context as CtxCalendar } from './Calendar.context';

const useHome = () => useContext(CtxHome);
const useCalendar = () => useContext(CtxCalendar);
const useRequest = () => useContext(CtxRequest);

export { useHome, useCalendar, useRequest };

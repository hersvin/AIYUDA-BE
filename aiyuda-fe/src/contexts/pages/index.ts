// Hersvin

import { useContext } from 'react';
import { Context as CtxTimeOff } from './TimeOff.context';
import { Context as CtxTimesheet } from './Timesheet.context';
import { Context as CtxCamera } from './use/Camera.context';
import { Context as CtxApprovals } from './approver/Approvals.context';
import { Context as CtxPendings } from './home/Pending.context';

const useTimeOff = () => useContext(CtxTimeOff);
const useTimesheet = () => useContext(CtxTimesheet);
const useCamera = () => useContext(CtxCamera);
const useApprovals = () => useContext(CtxApprovals);
const usePendings = () => useContext(CtxPendings);

export { useTimeOff, useTimesheet, useCamera, useApprovals, usePendings };

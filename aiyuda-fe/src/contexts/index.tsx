// Hersvin

import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';

import Login from 'app/auth/Login';
import Home from 'app/tabs/Home';
import Calendar from 'app/tabs/Calendar';
import Request from 'app/tabs/Request';
import Approvals from 'app/pages/home/approver/Approvals';
import TimeOff from 'app/pages/home/TimeOff';
import Timesheet from 'app/pages/home/Timesheet';
import UseCamera from 'app/pages/use/Camera';

import { CtxLogin } from './auth/Login.context';
import { CtxHome } from './tabs/Home.context';
import { CtxCalendar } from './tabs/Calendar.context';
import { CtxRequest } from './tabs/Request.context';
import { CtxApprovals } from './pages/approver/Approvals.context';
import { CtxTimeOff } from './pages/TimeOff.context';
import { CtxTimesheet } from './pages/Timesheet.context';
import { CtxCamera } from './pages/use/Camera.context';

export const RndrLogin = () => {
  return (
    <CtxLogin>
      <Login />
    </CtxLogin>
  );
};

export const RndrHome = () => {
  return (
    <CtxHome>
      <Home navigation={useNavigation()} />
    </CtxHome>
  );
};

export const RndrCalendar = () => {
  return (
    <CtxCalendar>
      <Calendar />
    </CtxCalendar>
  );
};

export const RndrRequest = () => {
  return (
    <CtxRequest>
      <Request />
    </CtxRequest>
  );
};

export const RndrApprovals = () => {
  return (
    <CtxApprovals>
      <Approvals />
    </CtxApprovals>
  );
};

export const RndrTimeOff = () => {
  return (
    <CtxTimeOff>
      <TimeOff />
    </CtxTimeOff>
  );
};

export const RndrTimesheet = () => {
  return (
    <CtxTimesheet>
      <Timesheet />
    </CtxTimesheet>
  );
};

export const RndrCamera = () => {
  return (
    <CtxCamera>
      <UseCamera />
    </CtxCamera>
  );
};

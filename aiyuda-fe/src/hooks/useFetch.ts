// Hersvin

import React from 'react';
import { ParamListBase } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { ARRAY } from '../constants/Array';
import { ERRORS } from '../constants/Errors';
import { STRINGS } from '../constants/Strings';
import { DateTimeUtils } from '../utils/DateTimeUtils';
import { Utils } from 'src/utils/Utils';
import { UtilsFetch } from 'src/utils/UtilsFetch';
import axios, { AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  Schedules,
  StateOTOFFRequest,
  StateCalendar,
  StateApplications,
  TypeHandle,
  StateHome,
  StateTimesheet,
  StateLoanDetails,
  StateLogin,
  StateTimeClock,
  PropsRequestSummary,
  TimeRecords,
  TypeError,
  StatePersonal,
  StatePayslip,
  StateClockInOut,
  StateLoanLedger,
  SchemaRequestApplications,
  SchemaCalendar,
  TypeSchemaPayslip,
  TypeNavStack,
  ParamsAttachedFile,
  TypeTimeOff,
  StateApplicationsDetails,
  SchemaApprovalsManager,
  TypeReqAction,
  TypeApprovalPromptItem,
} from 'src/types/Types';

import {
  APIMethods,
  ApprovalsAction,
  ApprovalsType,
  ContentTypes,
  FilingStatus,
  StatusCode,
  ValuesSchemaCalendarEntries,
} from 'src/constants/Values';

export const useFetch = {
  Refresh: async (nav: StackNavigationProp<ParamListBase>, callback?: () => void) => {
    let refreshToken: string = '';

    await AsyncStorage.getItem('RT').then((token: string | null) => {
      refreshToken = token ? JSON.parse(token)[0].split(';')[0]?.split('=')[1] : '';
    });

    const exit = async () => {
      Utils.alertSingle(ERRORS.sessionExpired, STRINGS.sessionExpired, async () => {
        await AsyncStorage.multiRemove(['RT', 'AT', 'Code']);
        nav.replace(STRINGS.pathLogin);
      });
    };

    await UtilsFetch.connect(
      APIMethods.POST,
      ContentTypes.JSON,
      `${process.env.EXPO_PUBLIC_REFRESH}`,
      undefined,
      `refreshToken=${refreshToken}`,
    )
      .then((response: { data: { accessToken: string }; status: number }) => {
        AsyncStorage.setItem('AT', JSON.stringify(response.data.accessToken));
        callback && callback();
      })
      .catch((error: Error) => {
        exit();
      });
  },

  ProcessedSchedule: async (
    nav: TypeNavStack['navigation'],
    state: StateOTOFFRequest,
    setState: React.Dispatch<Partial<StateOTOFFRequest>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    const dateQuery = state.date ? DateTimeUtils.dateDashToDefault(state.date) : DateTimeUtils.getCurrDateDefault();

    await UtilsFetch.connect(
      APIMethods.GET,
      ContentTypes.JSON,
      `${process.env.EXPO_PUBLIC_PROCESSED_SCHED + dateQuery}`,
    )
      .then((response: { data: { schedule: Schedules } }) => {
        setState({ schedule: response.data.schedule });
      })
      .catch(async (error: TypeError) => {
        const errors = await UtilsFetch.catchErrors(error);

        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          onRefresh: () =>
            useFetch.Refresh(nav, () => useFetch.ProcessedSchedule(nav, state, setState, handle, setHandle)),
          toastMessage: errors.code === StatusCode.BadRequest ? ERRORS.connFailed : ERRORS.noScheduleFound,
        });
      });
  },

  TimeRecord: async (
    nav: StackNavigationProp<ParamListBase>,
    state: StateOTOFFRequest,
    setState: React.Dispatch<Partial<StateOTOFFRequest>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    await UtilsFetch.connect(
      APIMethods.GET,
      ContentTypes.JSON,
      `${process.env.EXPO_PUBLIC_TIMERECORDS + DateTimeUtils.dateDashToDefault(state.date)}`,
    )
      .then((response: { data: { timeRecords: TimeRecords[] } }) => {
        setState({
          timeRecord: [
            {
              date: DateTimeUtils.timeWithSeconds(response.data.timeRecords[0].date),
              source: response.data.timeRecords[0].source,
            },
            {
              date: DateTimeUtils.timeWithSeconds(response.data.timeRecords[1].date),
              source: response.data.timeRecords[1].source,
            },
          ],
        });
      })
      .catch(async (error: TypeError) => {
        const errors = await UtilsFetch.catchErrors(error);

        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          onRefresh: () => useFetch.Refresh(nav, () => useFetch.TimeRecord(nav, state, setState, handle, setHandle)),
          toastSet: errors.code === StatusCode.InternalServerError ? 1 : 0,
          toastMessage: errors.code === StatusCode.InternalServerError ? ERRORS.noTimeRecord : ERRORS.connFailed,
        });
      });
  },

  LoginMount: async (
    navigation: StackNavigationProp<ParamListBase>,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    try {
      setHandle({ isLoading: true });
      const local = await AsyncStorage.multiGet(['RT', 'AT', 'Code']);

      local[0][1] &&
        local[1][1] &&
        local[2][1] &&
        Utils.resetNavigation(navigation, STRINGS.pathTabStack, STRINGS.pathTabHome);
    } catch (error) {
    } finally {
      setHandle({ isLoading: false });
    }
  },

  Login: async (
    state: StateLogin,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
    navigation: StackNavigationProp<ParamListBase>,
  ) => {
    !state.username || (!state.password && alert(ERRORS.incompleteCredentials));

    await UtilsFetch.connect(APIMethods.POST, ContentTypes.JSON, `${process.env.EXPO_PUBLIC_LOGIN}`, {
      username: state.username,
      password: state.password,
    })
      .then((response: { data: { accessToken: string }; headers: { 'set-cookie'?: string[] } }) => {
        AsyncStorage.multiSet([
          ['RT', JSON.stringify(response.headers['set-cookie'])],
          ['AT', JSON.stringify(response.data.accessToken)],
          ['Code', JSON.stringify(state.username)],
          ['ClockedData', ''],
        ]);

        Utils.resetNavigation(navigation, STRINGS.pathTabStack, STRINGS.pathTabHome);
      })
      .catch(async (error: TypeError) => {
        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          toastMessage: error.request.status === StatusCode.BadRequest ? ERRORS.invalidCredentials : ERRORS.error,
        });
      });
  },

  TimeClock: async (setState: React.Dispatch<Partial<StateTimeClock>>) => {
    try {
      await AsyncStorage.getItem('ClockedData').then((data: string | null) => {
        data && setState({ clocked: JSON.parse(data) });
      });
    } catch (error) {
      console.log(error);
    }
  },

  Calendar: async (
    nav: StackNavigationProp<ParamListBase>,
    state: StateCalendar,
    setState: React.Dispatch<Partial<StateCalendar>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    setHandle(handle.isLoading ? { isLoading: true } : { isLoadMore: true });

    await UtilsFetch.connect(
      APIMethods.GET,
      ContentTypes.JSON,
      `${process.env.EXPO_PUBLIC_CALENDAR}?Date=${state.calendarDate}`,
    )
      .then((response: { data: SchemaCalendar }) => {
        setState({ data: response.data });
      })
      .catch(async (error: TypeError) => {
        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          onRefresh: () => useFetch.Refresh(nav, () => useFetch.Calendar(nav, state, setState, handle, setHandle)),
          toastMessage: ERRORS.connFailed,
        });
      })
      .finally(() => setHandle({ isLoading: false, isLoadMore: false, isWaiting: false }));
  },

  Request: async (
    nav: StackNavigationProp<ParamListBase>,
    state: StateApplications,
    setState: React.Dispatch<Partial<StateApplications>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    setHandle({
      isLoading: state.page != 1 ? false : true,
      isLoadMore: true,
      isWaiting: state.page != 1 ? true : false,
    });

    let result = [];
    let url: unknown = UtilsFetch.panelNewRequestURL(state.selectedButton);

    await UtilsFetch.connect(
      APIMethods.GET,
      ContentTypes.JSON,
      `${url}?page=${state.page}&pageSize=${process.env.EXPO_PUBLIC_REQUEST_PAGESIZE + state.urlQuery}`,
    )
      .then((response: { data: { items: SchemaRequestApplications[] } }) => {
        result = response.data?.items;
        result.length <= 0 && state.data.length > 0 && setHandle({ isLoadMore: false });

        setState({
          data:
            state.page > 1 && handle.isLoadMore
              ? handle.isSecondary
                ? [...state.data, ...result.map((item) => ({ ...item, isChecked: false }))]
                : [...state.data, ...result]
              : handle.isSecondary
                ? result.map((item) => ({ ...item, isChecked: false }))
                : result,
        });
      })
      .catch(async (error: TypeError) => {
        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          onRefresh: () => useFetch.Refresh(nav, () => useFetch.Request(nav, state, setState, handle, setHandle)),
          toastMessage: ERRORS.connFailed,
          moreHandle: () =>
            setHandle({ isLoadMore: result.length < Number(process.env.EXPO_PUBLIC_REQUEST_PAGESIZE) ? false : true }),
        });
      })
      .finally(() => setHandle({ isLoading: false, isWaiting: false }));
  },

  RequestById: async (
    nav: StackNavigationProp<ParamListBase>,
    state: StateApplicationsDetails,
    setState: React.Dispatch<Partial<StateApplicationsDetails>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    let url: string = UtilsFetch.panelNewRequestURL(state.panel)!;

    await UtilsFetch.connect(APIMethods.GET, ContentTypes.JSON, `${url}/${state.data.filing.id}`)
      .then((response: { data: SchemaRequestApplications }) => {
        setState({ data: response.data });
      })
      .catch(async (error: TypeError) => {
        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          onRefresh: () => useFetch.Refresh(nav, () => useFetch.RequestById(nav, state, setState, handle, setHandle)),
          toastMessage: ERRORS.connFailed,
        });
      })
      .finally(() => setHandle({ isLoading: false, isWaiting: false }));
  },

  LoadFileAttach: async (
    setFile: React.Dispatch<React.SetStateAction<string>>,
    params: ParamsAttachedFile,
    parsed: Array<{ path: string; name: string }>,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    try {
      const extract = await Utils.extractFileAttach(params, parsed);
      const response = await fetch(extract);

      response.ok && setHandle({ isSuccess: true }), setFile(extract);
    } catch (error: unknown) {
      setHandle({ isSuccess: false });
    } finally {
      setHandle({ isLoading: false });
    }
  },

  SubmitRequest: async (
    nav: StackNavigationProp<ParamListBase>,
    panel: number,
    reqAction: number,
    data: string,
    updateData: SchemaRequestApplications,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    const [onReqAction] = ARRAY.reqAction as TypeReqAction[];
    const parsedUpdate = updateData;
    const parsed: PropsRequestSummary = await JSON.parse(data);
    const formData: any | FormData = new FormData();

    if (panel === 1 && parsed?.branch?.ID && parsed?.branch?.name) {
      formData.append('LocationBranchId', parsed?.branch?.ID);
      formData.append('LocationBranch', parsed?.branch?.name);
    }

    let dataSet = (await UtilsFetch.panelNewRequestFormData(panel, parsed)) as Array<{
      title: string;
      value: string | number | boolean;
    }>;

    dataSet.map((data) => {
      const typedData = data as { title: string; value: string | number | boolean };
      formData.append(typedData.title, typedData.value);
    });

    if (reqAction === onReqAction.Update || onReqAction.Cancel) {
      let dataSetUpdate = ARRAY.requestFormData(reqAction, parsedUpdate) as Array<{
        title: string;
        value: string | number | boolean;
      }>;

      dataSetUpdate.map((data) => {
        const typedData = data as { title: string; value: string | number | boolean };
        formData.append(typedData.title, typedData.value);
      });
    }

    formData.append('Reason', parsed?.reason);

    if (parsed?.attachment?.url === undefined) {
      const undefinedUri = parsed?.attachment?.uri;
      const split = parsed?.attachment?.uri.split('/');

      let type = ARRAY.imageFormat.includes(parsed?.attachment?.type!)
        ? `image/${parsed?.attachment?.type}`
        : `application/${parsed?.attachment?.type}`;

      if (reqAction === onReqAction.New) {
        undefinedUri === ''
          ? formData.append('FileAttachment', parsed?.attachment?.uri)
          : formData.append('FileAttachment', {
              name: split[split.length - 1],
              uri: parsed?.attachment?.uri,
              type: type,
            });
      } else {
        formData.append('UploadedFile', {
          name: split[split.length - 1],
          uri: parsed?.attachment?.uri,
          type: type,
        });
      }
    } else {
      formData.append('FileAttachment', parsed?.attachment?.url);
    }

    await UtilsFetch.connect(
      APIMethods.POST,
      ContentTypes.Multipart,
      UtilsFetch.panelNewRequestURL(panel, reqAction, parsedUpdate) as string,
      formData,
    )
      .then(() => {
        setHandle({ isSuccess: true });
      })
      .catch(async (error: TypeError) => {
        if (error.request.status === StatusCode.Unauthorized) {
          await useFetch.Refresh(nav, () =>
            useFetch.SubmitRequest(nav, panel, reqAction, data, updateData, handle, setHandle),
          );
        } else {
          const errors = await UtilsFetch.catchErrors(error);

          await UtilsFetch.catchEvent({
            error: error,
            setHandle: setHandle,
            toastSet: errors.code === 0 ? 0 : 1,
            toastMessage: UtilsFetch.requestError(
              errors.code,
              errors.parsed,
              UtilsFetch.handleErrorException(errors.response, ERRORS.appFilingException),
            ),
          });
        }
      })
      .finally(() => setHandle({ isLoading: false }));
  },

  TimeOff: async (
    nav: StackNavigationProp<ParamListBase>,
    setState: React.Dispatch<Partial<StateHome>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    setHandle({ isLoading: true });

    await UtilsFetch.connectAll([
      {
        method: APIMethods.GET,
        type: ContentTypes.JSON,
        url: process.env.EXPO_PUBLIC_LVLEDGER! + `?LeaveParameterId=1&BusinessYear=${DateTimeUtils.getCurrYear()}`,
      },
      {
        method: APIMethods.GET,
        type: ContentTypes.JSON,
        url: process.env.EXPO_PUBLIC_LVLEDGER! + `?LeaveParameterId=2&BusinessYear=${DateTimeUtils.getCurrYear()}`,
      },
    ])
      .then(
        axios.spread((vacation: TypeTimeOff, sick: TypeTimeOff) => {
          let sCount: number = 0,
            vCount: number = 0;

          vacation.data!.entries.forEach((entry: { debit: number; credit: number }) => {
            vCount += entry.debit + entry.credit;
          });

          sick.data!.entries.forEach((entry: { debit: number; credit: number }) => {
            sCount += entry.debit + entry.credit;
          });

          setState({
            leaveVacation: { count: vCount, entries: vacation.data!.entries },
            leaveSick: { count: sCount, entries: sick.data!.entries },
          });
        }),
      )
      .catch(async (error: TypeError) => {
        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          onRefresh: () => useFetch.Refresh(nav, () => useFetch.TimeOff(nav, setState, handle, setHandle)),
          toastMessage: ERRORS.connFailed,
        });
      })
      .finally(() => setHandle({ isLoading: false, refreshing: false }));
  },

  SingleApprovals: async (
    nav: StackNavigationProp<ParamListBase>,
    state: StateApplicationsDetails,
    setState: React.Dispatch<Partial<StateApplicationsDetails>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    let formSingle: Array<{ title: string; value: string }> = [];
    let url: string = await UtilsFetch.approvalsEndpoint(
      state.panel,
      ApprovalsType.Single,
      state.data.filing.filingStatus.id,
    );

    formSingle = await UtilsFetch.panelApprovalsFormData(state.panel, state.data);

    await UtilsFetch.connect(APIMethods.POST, ContentTypes.Multipart, url + `/${state.data.filing.id}`, formSingle)
      .then(async (response: { data: SchemaApprovalsManager }) => {
        setHandle({ isSuccess: true });
      })
      .catch(async (error: TypeError) => {
        const errors = await UtilsFetch.catchErrors(error);

        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          toastSet: errors.code === 0 ? 0 : 1,
          onRefresh: () =>
            useFetch.Refresh(nav, () => useFetch.SingleApprovals(nav, state, setState, handle, setHandle)),
          toastMessage: UtilsFetch.requestError(
            errors.code,
            errors.parsed,
            UtilsFetch.handleErrorException(errors.response, ERRORS.appFilingException),
          ),
        });
      })
      .finally(() => setHandle({ isLoading: false }));
  },

  BatchApprovals: async (
    nav: StackNavigationProp<ParamListBase>,
    state: StateApplications,
    setState: React.Dispatch<Partial<StateApplications>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    setHandle({ isLoading: true });

    let formBatchReview: SchemaApprovalsManager = { filings: [] },
      formBatchApproval: SchemaApprovalsManager = { filings: [] },
      successList: Array<TypeApprovalPromptItem> = [],
      failedList: Array<TypeApprovalPromptItem> = [];

    let urlReview: string = await UtilsFetch.approvalsEndpoint(
        state.selectedButton,
        ApprovalsType.Batch,
        FilingStatus.Reviewed,
      ),
      urlApproval: string = await UtilsFetch.approvalsEndpoint(
        state.selectedButton,
        ApprovalsType.Batch,
        handle.isAction === ApprovalsAction.Approve ? FilingStatus.Approved : FilingStatus.Cancelled,
      );

    state.data.forEach((item: SchemaRequestApplications) => {
      if (item.isChecked) {
        const filing = {
          recordId: item.filing.id,
          employeeId: item.id,
          companyId: item.companyId,
          documentNo: item.filing.documentNo,
        };

        handle.isAction === ApprovalsAction.Approve && item.filing.filingStatus.id === FilingStatus.Filed
          ? formBatchReview.filings.push(filing)
          : formBatchApproval.filings.push(filing);
      }
    });

    const onCheckStatus = (id: number, one: string, two: string, three: string) => {
      return (handle.isAction === ApprovalsAction.Approve && id) === FilingStatus.Filed
        ? one
        : (handle.isAction === ApprovalsAction.Approve && id) === FilingStatus.Reviewed
          ? two
          : handle.isAction === ApprovalsAction.Cancel
            ? three
            : undefined;
    };

    const onError = async (error: TypeError) => {
      const errors = await UtilsFetch.catchErrors(error);

      await UtilsFetch.catchEvent({
        error: error,
        setHandle: setHandle,
        toastSet: errors.code === 0 ? 0 : 1,
        onRefresh: () => useFetch.Refresh(nav, () => useFetch.BatchApprovals(nav, state, setState, handle, setHandle)),
        toastMessage: UtilsFetch.requestError(
          errors.code,
          errors.parsed,
          UtilsFetch.handleErrorException(errors.response, ERRORS.appFilingException),
        ),
      });
    };

    const onSuccess = async (data: SchemaApprovalsManager) => {
      let batchApprovalsStatus: {
        success: Array<TypeApprovalPromptItem>;
        errors: Array<TypeApprovalPromptItem>;
      } = await UtilsFetch.checkBatchApprovalsStatus(data);

      batchApprovalsStatus.success &&
        batchApprovalsStatus.success.forEach((item: TypeApprovalPromptItem) => {
          state.data.map((data: SchemaRequestApplications) => {
            data.filing.documentNo === item.documentNo &&
              successList.push({
                ...item,
                filingProcess: onCheckStatus(
                  data.filing.filingStatus.id,
                  STRINGS.reviewed,
                  STRINGS.approved,
                  STRINGS.cancelled,
                ),
              });
          });
        });

      batchApprovalsStatus.errors &&
        batchApprovalsStatus.errors.forEach((item: TypeApprovalPromptItem) => {
          state.data.map((data: SchemaRequestApplications) => {
            data.filing.documentNo === item.documentNo &&
              failedList.push({
                ...item,
                filingProcess: onCheckStatus(
                  data.filing.filingStatus.id,
                  STRINGS.toReview,
                  STRINGS.toApprove,
                  STRINGS.toCancel,
                ),
              });
          });
        });
    };

    if (formBatchReview.filings.length > 0) {
      await UtilsFetch.connect(APIMethods.POST, ContentTypes.JSON, urlReview, formBatchReview)
        .then(async (response: { data: SchemaApprovalsManager }) => {
          await onSuccess(response.data);

          formBatchApproval.filings.length <= 0 && setHandle({ isVisible: false, isSuccess: true });
        })
        .catch(async (error: TypeError) => {
          await onError(error);
        })
        .finally(() => setHandle({ isLoading: false }));
    }

    if (formBatchApproval.filings.length > 0) {
      await UtilsFetch.connect(APIMethods.POST, ContentTypes.JSON, urlApproval, formBatchApproval)
        .then(async (response: { data: SchemaApprovalsManager }) => {
          await onSuccess(response.data);
          setHandle({ isVisible: false, isSuccess: true });
        })
        .catch(async (error: TypeError) => {
          await onError(error);
        })
        .finally(() => setHandle({ isLoading: false }));
    }

    setState({
      successList: successList.length > 0 ? successList.flat() : [],
      failedList: failedList.length > 0 ? failedList.flat() : [],
    });
  },

  LoanLedger: async (setState: React.Dispatch<Partial<StateLoanLedger>>) => {
    setState({ data: ARRAY.loanLedger, filteredData: ARRAY.loanLedger });
  },

  Timesheet: async (
    nav: StackNavigationProp<ParamListBase>,
    state: StateTimesheet,
    setState: React.Dispatch<Partial<StateTimesheet>>,
    handle: TypeHandle,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    await UtilsFetch.connect(
      APIMethods.GET,
      ContentTypes.JSON,
      `${process.env.EXPO_PUBLIC_TIMESHEET}?Date=${state.calendarDate}`,
    )
      .then((response: { data: SchemaCalendar }) => {
        const res = response.data.calendarDate?.entries!;

        res.length > 0
          ? setState({
              clockIn: res[0],
              clockOut: res.length > 1 ? res[res.length - 1] : ValuesSchemaCalendarEntries,
            })
          : setState({
              clockIn: ValuesSchemaCalendarEntries,
              clockOut: ValuesSchemaCalendarEntries,
            });
      })
      .catch(async (error: TypeError) => {
        await UtilsFetch.catchEvent({
          error: error,
          setHandle: setHandle,
          onRefresh: () => useFetch.Refresh(nav, () => useFetch.Timesheet(nav, state, setState, handle, setHandle)),
          toastMessage: ERRORS.connFailed,
        });
      })
      .finally(() => setHandle({ isLoading: false, isLoadMore: false, isWaiting: false }));
  },

  LoanDetails: async (setState: React.Dispatch<Partial<StateLoanDetails>>) => {
    setState({
      status: ARRAY.loanDetails.info.DateApproved ? 1 : ARRAY.loanDetails.info.DateCancelled ? 2 : 0,
      dataInfo: ARRAY.loanDetails.info,
      dataDetails: ARRAY.loanDetails.details,
    });
  },

  Filed: async (panel: number, setState: React.Dispatch<Partial<unknown>>) => {
    setState({
      data: panel == 1 ? ARRAY.filed : ARRAY.reviewed,
      counter: panel == 1 ? ARRAY.filed.length : ARRAY.reviewed.length,
    });
  },

  Personal: async (setState: React.Dispatch<Partial<StatePersonal>>) => {
    setState({
      data: ARRAY.personal,
      details: ARRAY.personalDetails(ARRAY.personal),
    });
  },

  Payslip: async (setState: React.Dispatch<Partial<StatePayslip>>) => {
    setState({
      data: ARRAY.payslip,
      filteredData: ARRAY.payslip?.payHistory,
    });
  },

  PayslipDetails: async (setState: React.Dispatch<React.SetStateAction<TypeSchemaPayslip['recentPay'][0]>>) => {
    setState(ARRAY.payslip.recentPay[0]);
  },

  ClockInOut: async (
    state: StateClockInOut,
    setState: React.Dispatch<Partial<StateClockInOut>>,
    setHandle: React.Dispatch<Partial<TypeHandle>>,
  ) => {
    try {
      await AsyncStorage.getItem('ClockedData')
        .then((data: string | null) => {
          const parsed: { value: number; status: string; nextStatus: string } = JSON.parse(data!);

          let clocked = {
            ...state.clockedData,
            value: parsed?.value === 0 || !parsed?.value ? 1 : 0,
            status: state?.status,
            nextStatus: parsed?.value === 0 || !parsed?.value ? STRINGS.ClockOut : STRINGS.ClockIn,
            date: DateTimeUtils.getCurrDateDefault(),
            time: DateTimeUtils.getCurrTimeDefault(),
          };

          setState({ clockedData: clocked });
          AsyncStorage.setItem('ClockedData', JSON.stringify(clocked));
        })
        .then(() => setHandle({ isSuccess: true }));
    } catch (error) {
      setHandle({ isToast: { show: true, set: 0, message: error } });
    }
  },
};

/** Bills and their invoices name the vendor and receiver rather than describing an expense report submission. */
import useLocalize from '@hooks/useLocalize';
import useOnyx from '@hooks/useOnyx';
import {usePersonalDetail} from '@hooks/usePersonalDetails';

import {getBillPayHistoryMessage, getBillPayHistoryParticipantAccountID, getBillPayHistoryParticipantName, getBillPayParticipants} from '@libs/BillPayHistoryMessageUtils';
import getNonEmptyStringOnyxID from '@libs/getNonEmptyStringOnyxID';

import ReportActionItemBasicMessage from '@pages/inbox/report/ReportActionItemBasicMessage';

import ONYXKEYS from '@src/ONYXKEYS';
import {getBillPayHistoryParticipantSelector} from '@src/selectors/ReportAction';
import type {PersonalDetails} from '@src/types/onyx';

import React from 'react';

type BillPayHistoryContentProps = {
    reportID: string | undefined;
    reportActionID: string;
};

function BillPayHistoryContent({reportID, reportActionID}: BillPayHistoryContentProps) {
    const {translate, formatPhoneNumber} = useLocalize();
    const [participants] = useOnyx(`${ONYXKEYS.COLLECTION.REPORT}${getNonEmptyStringOnyxID(reportID)}`, {selector: getBillPayParticipants});
    const [historyParticipant] = useOnyx(`${ONYXKEYS.COLLECTION.REPORT_ACTIONS}${getNonEmptyStringOnyxID(reportID)}`, {
        selector: (reportActions) => getBillPayHistoryParticipantSelector(reportActions, reportActionID),
    });

    const participantNameSelector = (personalDetails: PersonalDetails | undefined) => getBillPayHistoryParticipantName({personalDetails, historyParticipant, translate, formatPhoneNumber});
    const [participant = ''] = usePersonalDetail(getBillPayHistoryParticipantAccountID(participants, historyParticipant), participantNameSelector);

    return (
        <ReportActionItemBasicMessage
            message={getBillPayHistoryMessage({translate, isInvoice: participants?.isInvoice, isCreatedAction: historyParticipant?.isCreatedAction, participant})}
        />
    );
}

export default BillPayHistoryContent;

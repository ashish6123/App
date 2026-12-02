/** Builds the Bill Pay history text shown in a report row, so the row and "Copy message" read the same participant and wording. */
import type {LocaleContextProps, LocalizedTranslate} from '@components/LocaleContextProvider';

import {temporaryGetDisplayNameOrDefault} from '@libs/PersonalDetailsUtils';

import CONST from '@src/CONST';
import type {getBillPayHistoryParticipantSelector} from '@src/selectors/ReportAction';
import type {PersonalDetails, Report} from '@src/types/onyx';

import type {OnyxEntry} from 'react-native-onyx';

type BillPayHistoryParticipant = ReturnType<typeof getBillPayHistoryParticipantSelector>;

// The vendor owns the invoice, and bill intake submits it to the receiver. The receiver owns the bill, and Auth sends the
// invoice's owner as the bill's sender.
function getBillPayParticipants(report: OnyxEntry<Report>) {
    const isInvoice = report?.type === CONST.REPORT.TYPE.INVOICE;
    return {
        isInvoice,
        senderAccountID: isInvoice ? report?.ownerAccountID : report?.billSenderAccountID,
        receiverAccountID: isInvoice ? report?.managerID : report?.ownerAccountID,
    };
}

type BillPayParticipants = ReturnType<typeof getBillPayParticipants>;

/** The account whose name the row shows: the sender on the creation row, otherwise the receiver of the submission. */
function getBillPayHistoryParticipantAccountID(participants: BillPayParticipants | undefined, historyParticipant: BillPayHistoryParticipant | undefined): number | undefined {
    if (historyParticipant?.isCreatedAction) {
        return participants?.senderAccountID;
    }
    return historyParticipant?.receiverAccountID ?? participants?.receiverAccountID;
}

type BillPayHistoryParticipantNameParams = {
    personalDetails: Partial<PersonalDetails> | undefined;
    historyParticipant: BillPayHistoryParticipant | undefined;
    translate: LocalizedTranslate;
    formatPhoneNumber: LocaleContextProps['formatPhoneNumber'];
};

// The API can omit names and logins from personal details for the other company. The submission already includes both emails.
function getBillPayHistoryParticipantName({personalDetails, historyParticipant, translate, formatPhoneNumber}: BillPayHistoryParticipantNameParams): string {
    return temporaryGetDisplayNameOrDefault({
        passedPersonalDetails: personalDetails,
        defaultValue: formatPhoneNumber((historyParticipant?.isCreatedAction ? historyParticipant.senderLogin : historyParticipant?.receiverLogin) ?? ''),
        translate,
        formatPhoneNumber,
    });
}

type BillPayHistoryMessageParams = {
    translate: LocalizedTranslate;
    isInvoice: boolean | undefined;
    isCreatedAction: boolean | undefined;
    participant: string;
};

function getBillPayHistoryMessage({translate, isInvoice, isCreatedAction, participant}: BillPayHistoryMessageParams): string {
    if (isCreatedAction) {
        return isInvoice ? translate('billPay.invoiceCreated', {sender: participant}) : translate('billPay.billCreated', {sender: participant});
    }
    return isInvoice ? translate('billPay.invoiceSubmitted', {receiver: participant}) : translate('billPay.billSubmitted', {receiver: participant});
}

export {getBillPayParticipants, getBillPayHistoryParticipantAccountID, getBillPayHistoryParticipantName, getBillPayHistoryMessage};
export type {BillPayParticipants};

import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import DashboardButton from './DashboardButton';
import Colors from '../../constants/Colors';
import i18n from '../../translationService';
import { selectUser } from '../../store/userSlice';
import { useAppSelector } from '../../hooks';
import { IconLibrary } from '../../types/Icons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Category, Transaction } from '../../types/Transaction';
import { fetchDueDateMessages } from '../../API/dueDateMessageAPI';
import { resolveDueDateMessage } from '../../utils/dueDateMessage';

export const ButtonGroup = () => {
  const colorScheme = useColorScheme();

  return (
    <View style={{ position: 'relative', zIndex: 1 }}>
      <View style={styles.buttonsContainer}>
        <View style={styles.labeledButton}>
          <DashboardButton
            route='/Deposit'
            iconName='deposit_icon'
            iconLibraryName={IconLibrary.Local}
          />
          <Text
            style={{
              ...styles.buttonLabel,
              color: Colors[colorScheme ?? 'light'].text,
            }}
          >
            {i18n.t('deposit')}
          </Text>
        </View>
        <View style={styles.labeledButton}>
          <DashboardButton
            route='/Send'
            params={{ isRequest: true }}
            iconName='request_icon_with_circle'
            iconLibraryName={IconLibrary.Local}
          />
          <Text
            style={{
              ...styles.buttonLabel,
              color: Colors[colorScheme ?? 'light'].text,
            }}
          >
            {i18n.t('dashboard_dashboard_buttons_request')}
          </Text>
        </View>
        <View style={styles.labeledButton}>
          <DashboardButton
            route='/Send'
            iconName='send_icon_with_circle'
            iconLibraryName={IconLibrary.Local}
          />
          <Text
            style={{
              ...styles.buttonLabel,
              color: Colors[colorScheme ?? 'light'].text,
            }}
          >
            {i18n.t('dashboard_dashboard_buttons_send')}
          </Text>
        </View>
      </View>
    </View>
  );
};

const calculateGarbagePrevented = (transactionHistory = []) => {
  const sumDeposits = transactionHistory.reduce((acc, item: Transaction) => {
    return item?.category in Category &&
      item?.category.toLocaleLowerCase() === 'deposit'
      ? acc + parseFloat(item?.amount + '')
      : acc;
  }, 0);

  return parseFloat(sumDeposits + '').toFixed(2);
};
interface DashboardProps {
  /** When false, only header (greeting, balance, co2) is rendered so buttons can straddle the gradient boundary in Home */
  includeButtons?: boolean;
}

export default function Dashboard({ includeButtons = true }: DashboardProps) {
  const colorScheme = useColorScheme();
  const user = useAppSelector(selectUser);
  const locale = i18n.locale ?? 'en';
  const isRTL = locale === 'he' || locale === 'iw' || locale === 'ar';
  const communityCoinLabel =
    user.communityCoin?.trim() || i18n.t('home_lira_shapira_currency_shorthand');
  // In Hebrew/Arabic: swap positions so shorthand is first (right), amount, then "you have" (left)
  const labelBeforeAmount = isRTL
    ? communityCoinLabel
    : i18n.t('home_lira_shapira_currency_you_have');
  const labelAfterAmount = isRTL
    ? i18n.t('home_lira_shapira_currency_you_have')
    : communityCoinLabel;
  const labelBeforeStyle = isRTL ? styles.LS : styles.subtitle;
  const labelAfterStyle = isRTL ? styles.subtitle : styles.LS;

  /** undefined = still loading; null = no DB message (show garbage line) */
  const [dueDateLine, setDueDateLine] = useState<string | null | undefined>(
    undefined
  );

  useEffect(() => {
    let cancelled = false;
    setDueDateLine(undefined);

    const loadDueDateMessage = async () => {
      try {
        const response = await fetchDueDateMessages();
        if (cancelled) {
          return;
        }
        if ('data' in response && response.data) {
          setDueDateLine(
            resolveDueDateMessage(response.data, user.communityId, locale)
          );
        } else {
          setDueDateLine(null);
        }
      } catch (error) {
        console.error('Error fetching due date message:', error);
        if (!cancelled) {
          setDueDateLine(null);
        }
      }
    };

    loadDueDateMessage();

    return () => {
      cancelled = true;
    };
  }, [user.communityId, locale]);

  return (
    <View>
      <View style={styles.headerContainer}>
        <Text
          style={{
            color: Colors[colorScheme ?? 'light'].text,
            ...styles.nameLabel,
            marginTop: 20,
          }}
        >
          {i18n.t('dashboard_greeting_message', { name: user.firstName })}
        </Text>
      </View>

      <View style={styles.dashboard}>
        <Text
          style={{
            color: Colors[colorScheme ?? 'light'].text,
            ...labelBeforeStyle, marginLeft: 10
          }}
        >
          {labelBeforeAmount}
        </Text>
        <View style={styles.amountDisplay}>
          <Text
            style={{
              color: Colors[colorScheme ?? 'light'].text,
              ...styles.title, marginLeft: 8, marginRight: 2,
            }}
          >
            {user.accountBalance != null && Number.isFinite(Number(user.accountBalance))
              ? Number(user.accountBalance).toFixed(1)
              : '0.0'}
          </Text>
          <Text
            style={{ color: Colors[colorScheme ?? 'light'].text, ...labelAfterStyle }}
          >
            {labelAfterAmount}
          </Text>
        </View>
      </View>
      <Text
        style={{
          color: Colors[colorScheme ?? 'light'].text,
          ...styles.co2eText,
          marginLeft: isRTL ? 20 : 2,
        }}
      >
        {dueDateLine === undefined
          ? null
          : dueDateLine ?? (
              <>
                {i18n.t('dashboard_You_have_prevented_kilos_of_garbage', {
                  kilos: calculateGarbagePrevented(user.transactions ?? []),
                })}{' '}
                <FontAwesome name='truck' size={30} color='#e1a6a6' />
              </>
            )}
      </Text>
      {includeButtons && <ButtonGroup />}
    </View>
  );
}
const styles = StyleSheet.create({
  dashboard: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginRight: 10,
  },
  amountDisplay: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtitle: {
    fontSize: 17,
    textAlign: 'center',
    margin: 10,
  },
  labeledButton: {
    flexDirection: 'column',
    alignContent: 'center',
    textAlign: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  shadowPhantom: {
    shadowColor: '#272424',
    shadowOffset: { width: -1, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    borderRadius: 50,
    height: 70,
    width: 68,
    top: -10,
    position: 'absolute',
  },
  buttonsContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    top: 60,
    gap: 16,
    zIndex: 2,
  },
  buttonLabel: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  co2eText: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontWeight: 500,
    gap: 10,
  },
  LS: {
    display: 'flex',
    justifyContent: 'center',
    fontWeight: 500,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  nameLabel: {
    fontSize: 18,
    textAlign: 'center',
    flex: 2,
  },
});

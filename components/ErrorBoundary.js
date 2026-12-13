/**
 * ErrorBoundary.js
 * Fängt Fehler, die beim Rendern eines Screens passieren, und zeigt statt eines Absturzes
 * „Something went wrong“ mit „Try again“. „Try again“ setzt den Fehler zurück und rendert die
 * Screens neu. Muss eine Klassenkomponente sein, weil React Render-Fehler nur mit
 * getDerivedStateFromError/componentDidCatch abfangen kann (kein Hook dafür).
 * Spec: openspec/changes/fix-review-findings/specs/app-shell/spec.md („Error fallback“)
 */
import { Component } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors } from '../theme/colors';
import { spacing, typography } from '../theme/typography';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.retry = this.retry.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Im Development Build zusätzlich in der Metro-Konsole sichtbar.
    console.error('SettlUp screen error', error, info?.componentStack);
  }

  retry() {
    this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={styles.center}>
        <Text style={styles.title} accessibilityRole="header">
          Something went wrong
        </Text>
        <Text style={styles.text}>
          SettlUp hit an unexpected error. Your saved expenses are not affected.
        </Text>
        <PrimaryButton label="Try again" onPress={this.retry} style={styles.button} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xxl,
    backgroundColor: colors.background,
    gap: spacing.m,
  },
  title: {
    ...typography.title,
    color: colors.text,
    textAlign: 'center',
  },
  text: {
    ...typography.label,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.l,
    alignSelf: 'stretch',
  },
});

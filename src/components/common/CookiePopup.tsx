import { useEffect } from "react";
import * as CookieConsent from "vanilla-cookieconsent";
import "vanilla-cookieconsent/dist/cookieconsent.css";

export default function CookiePopup() {
    useEffect(() => {
        CookieConsent.run({
            disablePageInteraction: true,
            guiOptions: {
                consentModal: {
                    layout: "box",
                    position: "middle center",
                    equalWeightButtons: true,
                }
            },

            categories: {
                necessary: {
                    enabled: true,
                    readOnly: true
                },
                analytics: {
                    enabled: false
                }
            },

            language: {
                default: 'en',
                translations: {
                    en: {
                        consentModal: {
                            title: 'We use cookies',
                            description: 'This game stores your consent choices and demonstrates optional cookies. No analytics data is collected.',
                            acceptAllBtn: 'Accept all',
                            acceptNecessaryBtn: 'Only accept necessary',
                            showPreferencesBtn: 'Manage preferences'
                        },
                        preferencesModal: {
                            title: 'Manage cookie preferences',
                            acceptAllBtn: 'Accept all',
                            acceptNecessaryBtn: 'Only accept necessary',
                            savePreferencesBtn: 'Accept current selection',
                            closeIconLabel: 'Close modal',
                            sections: [
                                {
                                    title: 'Strictly Necessary cookies',
                                    description: 'We save your consent preferences and a demonstration cookie with a fixed value.',
                                    linkedCategory: 'necessary'
                                },
                                {
                                    title: 'Performance and Analytics',
                                    description: 'This option adds a demonstration cookie with a fixed value. It does not track your activity.',
                                    linkedCategory: 'analytics'
                                },
                                {
                                    title: 'More information',
                                    description: 'For any queries in relation to my policy on cookies and your choices, please <a href="https://github.com/DeLinev/HanoiTower/issues">contact us</a>'
                                }
                            ]
                        }
                    }
                }
            },
            onConsent: ({ cookie }) => {
                // These demonstration cookies contain fixed values only.
                document.cookie = "necessary-cookie=necessary; Path=/; SameSite=Lax";
                document.cookie = cookie.categories.includes("analytics")
                    ? "analytics-cookie=analytics; Path=/; SameSite=Lax"
                    : "analytics-cookie=; Max-Age=0; Path=/; SameSite=Lax";
            }
        });
    }, []);

    return null;
}

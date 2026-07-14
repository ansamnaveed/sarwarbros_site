(function () {
  const { createApp, nextTick } = Vue;

  createApp({
    data() {
      return {
        configured: window.SarwarFirebase.isReady(),
        site: window.SarwarFirebase.getDefaultData(),
        draftJson: "",
        user: null,
        busy: false,
        message: "",
        loginForm: {
          email: "",
          password: ""
        },
        contactMessages: [],
        jobApplications: [],
        courseEnrollments: [],
        unsubscribers: []
      };
    },

    mounted() {
      this.draftJson = JSON.stringify(this.site, null, 2);
      window.SarwarFirebase.subscribeSite((data) => {
        this.site = data;
        this.draftJson = JSON.stringify(data, null, 2);
        this.refreshIcons();
      }, this.showError);

      window.SarwarFirebase.onAuthStateChanged((user) => {
        this.user = user;
        this.message = "";
        this.clearInboxListeners();
        if (user) {
          this.startInboxListeners();
        }
        this.refreshIcons();
      });

      this.refreshIcons();
    },

    beforeUnmount() {
      this.clearInboxListeners();
    },

    methods: {
      refreshIcons() {
        nextTick(() => {
          if (window.lucide) {
            window.lucide.createIcons({
              attrs: {
                "stroke-width": 2
              }
            });
          }
        });
      },

      showError(error) {
        this.message = error.message || String(error);
      },

      login() {
        this.busy = true;
        this.message = "";

        window.SarwarFirebase.signIn(this.loginForm.email, this.loginForm.password)
          .catch((error) => {
            this.message = error.message;
          })
          .finally(() => {
            this.busy = false;
            this.refreshIcons();
          });
      },

      logout() {
        window.SarwarFirebase.signOut();
      },

      formatJson() {
        try {
          this.draftJson = JSON.stringify(JSON.parse(this.draftJson), null, 2);
          this.message = "JSON formatted.";
        } catch (error) {
          this.message = "JSON error: " + error.message;
        }
      },

      loadDefaults() {
        this.draftJson = JSON.stringify(window.SarwarFirebase.getDefaultData(), null, 2);
        this.message = "Default content loaded in editor.";
      },

      save() {
        let parsed;

        try {
          parsed = JSON.parse(this.draftJson);
        } catch (error) {
          this.message = "JSON error: " + error.message;
          return;
        }

        this.busy = true;
        this.message = "";

        window.SarwarFirebase.saveSite(parsed)
          .then(() => {
            this.message = "Website content saved to Firestore.";
          })
          .catch((error) => {
            this.message = error.message;
          })
          .finally(() => {
            this.busy = false;
            this.refreshIcons();
          });
      },

      downloadJson() {
        const blob = new Blob([this.draftJson], {
          type: "application/json"
        });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "sarwar-bros-site-content.json";
        link.click();
        URL.revokeObjectURL(link.href);
      },

      startInboxListeners() {
        this.unsubscribers = [
          window.SarwarFirebase.subscribeCollection("contactMessages", (items) => {
            this.contactMessages = items;
          }, this.showError),
          window.SarwarFirebase.subscribeCollection("jobApplications", (items) => {
            this.jobApplications = items;
          }, this.showError),
          window.SarwarFirebase.subscribeCollection("courseEnrollments", (items) => {
            this.courseEnrollments = items;
          }, this.showError)
        ];
      },

      clearInboxListeners() {
        this.unsubscribers.forEach((unsubscribe) => {
          if (typeof unsubscribe === "function") {
            unsubscribe();
          }
        });
        this.unsubscribers = [];
      }
    }
  }).mount("#adminApp");
})();

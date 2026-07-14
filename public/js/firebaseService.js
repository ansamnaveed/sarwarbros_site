(function () {
  const DEFAULT_PATH = ["site", "public"];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function isPlainObject(value) {
    return Object.prototype.toString.call(value) === "[object Object]";
  }

  function mergeDeep(base, incoming) {
    const output = clone(base);

    Object.keys(incoming || {}).forEach((key) => {
      const current = incoming[key];
      if (Array.isArray(current)) {
        output[key] = clone(current);
      } else if (isPlainObject(current) && isPlainObject(output[key])) {
        output[key] = mergeDeep(output[key], current);
      } else if (current !== undefined) {
        output[key] = current;
      }
    });

    return output;
  }

  function hasFirebaseConfig() {
    const config = window.SARWAR_FIREBASE_CONFIG || {};
    return Boolean(
      config.apiKey &&
        config.projectId &&
        !String(config.apiKey).includes("YOUR_") &&
        !String(config.projectId).includes("YOUR_")
    );
  }

  function getDocRef(db) {
    const path = window.SARWAR_FIRESTORE_DOC_PATH || DEFAULT_PATH;
    return db.collection(path[0]).doc(path[1]);
  }

  const service = {
    app: null,
    db: null,
    auth: null,
    configured: false,

    init() {
      this.configured = hasFirebaseConfig();

      if (!this.configured || !window.firebase) {
        return false;
      }

      if (!firebase.apps.length) {
        this.app = firebase.initializeApp(window.SARWAR_FIREBASE_CONFIG);
      } else {
        this.app = firebase.app();
      }

      this.db = firebase.firestore();
      this.auth = firebase.auth();
      return true;
    },

    isReady() {
      return Boolean(this.db);
    },

    getDefaultData() {
      return clone(window.SARWAR_DEFAULT_DATA);
    },

    subscribeSite(onData, onError) {
      if (!this.isReady()) {
        onData(this.getDefaultData(), {
          source: "default",
          message: "Firebase is not configured yet."
        });
        return function () {};
      }

      return getDocRef(this.db).onSnapshot(
        (snapshot) => {
          const data = snapshot.exists ? snapshot.data() : {};
          onData(mergeDeep(this.getDefaultData(), data), {
            source: snapshot.exists ? "firestore" : "default",
            message: snapshot.exists
              ? "Live content loaded from Firestore."
              : "Firestore document is empty. Default content is showing."
          });
        },
        (error) => {
          onError(error);
          onData(this.getDefaultData(), {
            source: "default",
            message: "Firestore could not be read. Default content is showing."
          });
        }
      );
    },

    saveSite(data) {
      if (!this.isReady()) {
        return Promise.reject(new Error("Firebase is not configured."));
      }

      const payload = Object.assign({}, clone(data), {
        meta: Object.assign({}, data.meta || {}, {
          updatedAt: new Date().toISOString()
        })
      });

      return getDocRef(this.db).set(payload, { merge: false });
    },

    addRecord(collectionName, payload) {
      if (!this.isReady()) {
        return Promise.reject(new Error("Firebase is not configured."));
      }

      return this.db.collection(collectionName).add(
        Object.assign({}, payload, {
          status: "new",
          createdAtClient: new Date().toISOString(),
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        })
      );
    },

    subscribeCollection(collectionName, onData, onError) {
      if (!this.isReady()) {
        onData([]);
        return function () {};
      }

      return this.db
        .collection(collectionName)
        .orderBy("createdAt", "desc")
        .limit(100)
        .onSnapshot(
          (snapshot) => {
            onData(
              snapshot.docs.map((doc) =>
                Object.assign(
                  {
                    id: doc.id
                  },
                  doc.data()
                )
              )
            );
          },
          onError
        );
    },

    signIn(email, password) {
      if (!this.auth) {
        return Promise.reject(new Error("Firebase Auth is not configured."));
      }

      return this.auth.signInWithEmailAndPassword(email, password);
    },

    signOut() {
      if (!this.auth) {
        return Promise.resolve();
      }

      return this.auth.signOut();
    },

    onAuthStateChanged(callback) {
      if (!this.auth) {
        callback(null);
        return function () {};
      }

      return this.auth.onAuthStateChanged(callback);
    }
  };

  service.init();
  window.SarwarFirebase = service;
})();

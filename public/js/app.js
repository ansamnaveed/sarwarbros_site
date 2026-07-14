(function () {
  const { createApp, nextTick } = Vue;

  createApp({
    data() {
      return {
        site: window.SarwarFirebase.getDefaultData(),
        backendStatus: "",
        isMenuOpen: false,
        activeServiceId: "government",
        jobFilter: "all",
        selectedCourse: null,
        isSubmitting: false,
        contactStatus: "",
        courseStatus: "",
        contactForm: {
          name: "",
          phone: "",
          service: "",
          message: ""
        },
        courseForm: {
          name: "",
          phone: "",
          course: ""
        },
        navItems: [
          { label: "About", href: "#about" },
          { label: "Services", href: "#services" },
          { label: "Jobs", href: "#jobs" },
          { label: "Courses", href: "#courses" },
          { label: "Contact", href: "#contact" }
        ]
      };
    },

    computed: {
      activeService() {
        return (
          this.site.serviceGroups.find((group) => group.id === this.activeServiceId) ||
          this.site.serviceGroups[0]
        );
      },

      filteredJobs() {
        if (this.jobFilter === "open") {
          return this.site.jobs.filter((job) => job.isOpen);
        }

        if (this.jobFilter === "closed") {
          return this.site.jobs.filter((job) => !job.isOpen);
        }

        return this.site.jobs;
      },

      mapEmbedUrl() {
        return "https://www.google.com/maps?q=" + encodeURIComponent(this.site.brand.mapQuery) + "&output=embed";
      },

      googleBusiness() {
        const brand = this.site.brand || {};
        const data = this.site.googleBusiness || {};
        const name = data.name || brand.name || "Sarwar Bros. IT Services";
        const address = data.address || "6R7H+H99, Gaggoo Mandi, 61000";
        const phone = data.phone || "+92 310 6913364";
        const reviewCount = Number(data.reviewCount || 1);
        const currentUrl = window.location.href.split("#")[0];

        return {
          sourceLabel: data.sourceLabel || "Google Search & Maps",
          name,
          rating: data.rating || "5.0",
          reviewText:
            data.reviewText ||
            reviewCount + " Google review" + (reviewCount === 1 ? "" : "s"),
          category: data.category || "Computer support and services in Gaggo",
          locatedIn: data.locatedIn || "Mughal pura chowk gaggoo",
          address,
          phone,
          phoneHref: data.phoneHref || phone,
          logo: data.logo || brand.logo,
          websiteUrl: data.websiteUrl || brand.website || currentUrl,
          profileUrl:
            data.profileUrl ||
            "https://www.google.com/search?q=" + encodeURIComponent(name + " Gaggoo"),
          directionsUrl:
            data.directionsUrl ||
            "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(address)
        };
      },

      doubledAnnouncements() {
        const items = this.site.announcements || [];
        return items.concat(items).map((text, index) => ({
          text,
          key: text + index
        }));
      }
    },

    mounted() {
      window.SarwarFirebase.subscribeSite(
        (data, status) => {
          this.site = data;
          this.backendStatus = status.message;
          if (!this.site.serviceGroups.find((group) => group.id === this.activeServiceId)) {
            this.activeServiceId = this.site.serviceGroups[0] ? this.site.serviceGroups[0].id : "";
          }
          this.afterRender();
        },
        (error) => {
          this.backendStatus = error.message;
        }
      );

      this.afterRender();
      window.addEventListener("keydown", this.handleEscape);
    },

    beforeUnmount() {
      window.removeEventListener("keydown", this.handleEscape);
    },

    methods: {
      afterRender() {
        nextTick(() => {
          this.setupReveal();
          this.refreshIcons();
        });
      },

      refreshIcons() {
        if (window.lucide) {
          window.lucide.createIcons({
            attrs: {
              "stroke-width": 2
            }
          });
        }
      },

      setupReveal() {
        const elements = document.querySelectorAll(".reveal:not(.is-visible)");

        if (!("IntersectionObserver" in window)) {
          elements.forEach((element) => element.classList.add("is-visible"));
          return;
        }

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
              }
            });
          },
          {
            threshold: 0.16
          }
        );

        elements.forEach((element) => observer.observe(element));
      },

      toggleMenu() {
        this.isMenuOpen = !this.isMenuOpen;
        this.afterRender();
      },

      closeMenu() {
        this.isMenuOpen = false;
        this.afterRender();
      },

      handleEscape(event) {
        if (event.key === "Escape") {
          this.closeMenu();
        }
      },

      phoneHref(phone) {
        return "tel:" + String(phone || "").replace(/[^\d+]/g, "");
      },

      whatsappUrl(message) {
        const phone = String(this.site.brand.whatsapp || "").replace(/[^\d]/g, "");
        return "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
      },

      escapeHtml(value) {
        const entities = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;"
        };

        return String(value || "").replace(/[&<>"']/g, (character) => entities[character]);
      },

      plainTextToHtml(value) {
        return String(value || "")
          .split(/\n{2,}/)
          .map((paragraph) => "<p>" + this.escapeHtml(paragraph).replace(/\n/g, "<br>") + "</p>")
          .join("");
      },

      sanitizeRichText(value) {
        const raw = String(value || "").trim();
        const fallback = "<p>Job details will be updated soon.</p>";
        const allowedTags = new Set(["A", "B", "STRONG", "I", "EM", "U", "P", "BR", "UL", "OL", "LI", "H4", "H5", "H6"]);
        const hasHtml = /<\/?[a-z][\s\S]*>/i.test(raw);
        const wrapper = document.createElement("div");

        wrapper.innerHTML = raw ? (hasHtml ? raw : this.plainTextToHtml(raw)) : fallback;

        Array.from(wrapper.querySelectorAll("*")).forEach((node) => {
          if (!node.parentNode) {
            return;
          }

          if (!allowedTags.has(node.tagName)) {
            while (node.firstChild) {
              node.parentNode.insertBefore(node.firstChild, node);
            }
            node.parentNode.removeChild(node);
            return;
          }

          Array.from(node.attributes).forEach((attribute) => {
            const name = attribute.name.toLowerCase();
            if (node.tagName === "A" && name === "href") {
              node.setAttribute("href", this.normalizeUrl(attribute.value));
              node.setAttribute("target", "_blank");
              node.setAttribute("rel", "noreferrer");
            } else {
              node.removeAttribute(attribute.name);
            }
          });
        });

        return wrapper.innerHTML;
      },

      jobDescription(job) {
        return this.sanitizeRichText(job.description || job.descrition || job.summary);
      },

      normalizeUrl(value) {
        const url = String(value || "").trim();

        if (!url || /^(javascript:|data:|vbscript:)/i.test(url)) {
          return "";
        }

        if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) {
          return url;
        }

        return "https://" + url.replace(/^\/+/, "");
      },

      jobApplyUrl(job) {
        return this.normalizeUrl(job.website_url || job.websiteUrl || job.apply_url || job.applyUrl);
      },

      canApply(job) {
        return Boolean(job.isOpen && this.jobApplyUrl(job));
      },

      jobImageUrl(job) {
        const rawUrl = String(job.image_url || job.imageUrl || job.image || job.advertisement_url || "").trim();

        if (!rawUrl) {
          return "";
        }

        const driveFileMatch = rawUrl.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
        const driveIdMatch = rawUrl.match(/drive\.google\.com\/(?:open|uc|thumbnail)[^?]*\?[^#]*[?&]?id=([^&]+)/i);

        if (driveFileMatch && driveFileMatch[1]) {
          return "https://drive.google.com/uc?export=view&id=" + encodeURIComponent(driveFileMatch[1]);
        }

        if (driveIdMatch && driveIdMatch[1]) {
          return "https://drive.google.com/uc?export=view&id=" + encodeURIComponent(driveIdMatch[1]);
        }

        return this.normalizeUrl(rawUrl);
      },

      hideBrokenImage(event) {
        const frame = event.target.closest(".job-image");
        if (frame) {
          frame.classList.add("image-error");
        }
      },

      selectCourse(course) {
        this.selectedCourse = course;
        this.courseForm.course = course.title;
        document.querySelector("#courses .lead-panel")?.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
        this.afterRender();
      },

      submitContact() {
        this.isSubmitting = true;
        this.contactStatus = "";

        window.SarwarFirebase.addRecord("contactMessages", this.contactForm)
          .then(() => {
            this.contactStatus = "Your request has been sent.";
            this.contactForm = {
              name: "",
              phone: "",
              service: "",
              message: ""
            };
          })
          .catch(() => {
            const text = [
              "Salam Sarwar Bros.",
              "Name: " + this.contactForm.name,
              "Phone: " + this.contactForm.phone,
              "Service: " + this.contactForm.service,
              "Message: " + this.contactForm.message
            ].join("\n");
            window.open(this.whatsappUrl(text), "_blank", "noopener");
            this.contactStatus = "Firebase is not configured yet, so the request opened in WhatsApp.";
          })
          .finally(() => {
            this.isSubmitting = false;
            this.afterRender();
          });
      },

      submitCourseLead() {
        this.isSubmitting = true;
        this.courseStatus = "";

        window.SarwarFirebase.addRecord("courseEnrollments", this.courseForm)
          .then(() => {
            this.courseStatus = "Enrollment request sent.";
            this.courseForm = {
              name: "",
              phone: "",
              course: ""
            };
            this.selectedCourse = null;
          })
          .catch(() => {
            const text = [
              "Salam Sarwar Bros.",
              "I want to enroll in: " + this.courseForm.course,
              "Name: " + this.courseForm.name,
              "Phone: " + this.courseForm.phone
            ].join("\n");
            window.open(this.whatsappUrl(text), "_blank", "noopener");
            this.courseStatus = "Firebase is not configured yet, so the enrollment opened in WhatsApp.";
          })
          .finally(() => {
            this.isSubmitting = false;
            this.afterRender();
          });
      }
    }
  }).mount("#app");
})();

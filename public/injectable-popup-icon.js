// Injectable script to add a popup icon on text selection
(function () {
    'use strict';
    let popupIcon = null; // Reference to the floating icon element
    let dialog = null; // Reference to the dialog element
    let projectInformations = [];
    const projectInformationsLocal = JSON.parse(window.localStorage.getItem('project_informations'));
    if (projectInformationsLocal) {
        projectInformations = projectInformationsLocal.project_informations || [];
    }
    let lastSelection = null;


    // Function to create and position the popup icon
    function showPopupIcon(selection) {
        if (!selection || selection.rangeCount === 0) return;

        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        const selectedText = selection.toString().trim();
        lastSelection = selectedText;

        // Only proceed if there's actual selected text
        if (!selectedText || rect.width === 0 || rect.height === 0) {
            hidePopupIcon();
            return;
        }

        // Create the icon if it doesn't exist
        if (!popupIcon) {
            popupIcon = document.createElement('div');
            popupIcon.innerHTML = `
                <button style="
                    position: absolute;
                    top: ${rect.bottom + window.scrollY + 5}px;
                    left: ${rect.left + window.scrollX + rect.width / 2}px;
                    transform: translateX(-50%);
                    background: #007bff;
                    color: white;
                    border: none;
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    cursor: pointer;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                    transition: opacity 0.2s, transform 0.2s;
                    z-index: 10000;
                    font-size: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                " onmouseover="this.style.transform='translateX(-50%) scale(1.1)'" onmouseout="this.style.transform='translateX(-50%) scale(1)'">
                    📋 <!-- Or use an SVG/icon here -->
                </button>
            `;
            document.body.appendChild(popupIcon);

            // Add click handler
            const button = popupIcon.querySelector('button');
            button.addEventListener('click', () => {
                showDialog(lastSelection);
            });
        } else {
            // Update position if icon already exists
            const button = popupIcon.querySelector('button');
            button.style.top = `${rect.bottom + window.scrollY + 5}px`;
            button.style.left = `${rect.left + window.scrollX + rect.width / 2}px`;
        }

        // Show the icon with fade-in effect
        popupIcon.style.display = 'block';
        popupIcon.querySelector('button').style.opacity = '1';
    }

    // Function to show the dialog
    function showDialog(selectedText) {
        if (dialog) {
            dialog.style.display = 'flex';
            return;
        }

        dialog = document.createElement('div');
        dialog.innerHTML = `
            <div style="
                position: fixed;
                inset: 0;
                background: rgba(0,0,0,0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 20000;
                p-4;
            ">
                <div style="
                    background: white;
                    border-radius: 0.75rem;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                    width: 100%;
                    max-width: 28rem;
                    transform: scale(1);
                    transition: transform 0.2s;
                    padding: 1.5rem;
                ">
                    <h3 style="font-size: 1.25rem; font-weight: bold; color: #111827; margin-bottom: 1rem;">Add Time Entry</h3>
                    <form id="timeEntryForm" style="display: flex; flex-direction: column; gap: 1rem;">
                        <!-- Project Selection -->
                        <div>
                            <label style="display: block; font-size: 0.875rem; font-weight: 500; color: #374151; margin-bottom: 0.5rem;">Select Project</label>
                            <select id="project" style="width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.5rem; transition: border-color 0.2s; min-height : 75px !important;" required>
                                <option value="">Choose a project...</option>
                                ${projectInformations.map((project) => `<option value="${project.id}">${project.name}</option>`).join('')}
                            </select>
                        </div>
                        <!-- Hours Input -->
                        <div>
                            <label style="display: block; font-size: 0.875rem; font-weight: 500; color: #374151; margin-bottom: 0.5rem;">Hours</label>
                            <input id="hours" type="number" step="0.01" min="0" placeholder="e.g., 3.33" style="width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.5rem; transition: border-color 0.2s;" required />
                        </div>
                        <!-- Date Selection -->
                        <div>
                            <label style="display: block; font-size: 0.875rem; font-weight: 500; color: #374151; margin-bottom: 0.5rem;">Date</label>
                            <input id="date" type="date" style="width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.5rem; transition: border-color 0.2s;" required />
                        </div>
                        <!-- Description -->
                        <div>
                            <label style="display: block; font-size: 0.875rem; font-weight: 500; color: #374151; margin-bottom: 0.5rem;">Description</label>
                            <textarea id="description" placeholder="Describe the work done..." style="width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.5rem; height: 5rem; resize: none; transition: border-color 0.2s;" required>${selectedText}</textarea>
                        </div>
                        <!-- Buttons -->
                        <div style="display: flex; justify-content: flex-end; gap: 0.75rem; margin-top: 1rem;">
                            <button type="button" id="cancelBtn" style="padding: 0.5rem 1rem; background: #e5e7eb; color: #1f2937; border: none; border-radius: 0.5rem; cursor: pointer; transition: background-color 0.2s;">Cancel</button>
                            <button type="submit" style="padding: 0.5rem 1rem; background: #2563eb; color: white; border: none; border-radius: 0.5rem; cursor: pointer; transition: background-color 0.2s;">Save Entry</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.appendChild(dialog);

        // Set default date to today
        const dateInput = dialog.querySelector('#date');
        dateInput.value = new Date().toISOString().split('T')[0];

        // Add event listeners
        const form = dialog.querySelector('#timeEntryForm');
        const cancelBtn = dialog.querySelector('#cancelBtn');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const projectField = dialog.querySelector('#project')
            const hoursField = dialog.querySelector('#hours')
            const dateField = dialog.querySelector('#date')
            const descriptionField = dialog.querySelector('#description')
            const project = projectField.value;
            const hours = hoursField.value;
            const date = dateField.value;
            const description = descriptionField.value.trim();

            if (!project || !hours || !description) {
                alert('Please fill in all fields');
                return;
            }

            const matchedProject = projectInformations.find(p => p.id == project);
            if (!matchedProject) {
                alert('Project not found');
                return;
            }

            // Dispatch event with form data
            document.dispatchEvent(new CustomEvent('INJECTABLE_EVENT', {
                detail: {
                    type: 'TIME_ENTRY_SAVED',
                    payload: {
                        projectId: project,
                        projectName: matchedProject.name, // Update based on selected project
                        hours: parseFloat(hours),
                        description,
                        date,
                    }
                },
                bubbles: true
            }));

            hideDialog();
        });

        cancelBtn.addEventListener('click', hideDialog);
    }

    // Function to hide the dialog
    function hideDialog() {
        if (dialog) {
            const projectField = dialog.querySelector('#project')
            const hoursField = dialog.querySelector('#hours')
            const dateField = dialog.querySelector('#date')
            const descriptionField = dialog.querySelector('#description')
            projectField.value = ''
            hoursField.value = ''
            dateField.value = ''
            descriptionField.value = ''

            dialog.style.display = 'none';
        }
    }

    // Function to hide the popup icon
    function hidePopupIcon() {
        if (popupIcon) {
            popupIcon.style.display = 'none';
        }
    }

    // Event listener for text selection changes
    document.addEventListener('selectionchange', () => {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            showPopupIcon(selection);
        } else {
            hidePopupIcon();
        }
    });

    // Also listen for mouseup to catch selections more reliably
    document.addEventListener('mouseup', () => {
        setTimeout(() => {
            const selection = window.getSelection();
            if (selection.rangeCount > 0) {
                showPopupIcon(selection);
            } else {
                hidePopupIcon();
            }
        }, 10); // Small delay to ensure selection is updated
    });

    // Hide icon when clicking elsewhere
    document.addEventListener('click', (e) => {
        if (popupIcon && !popupIcon.contains(e.target)) {
            hidePopupIcon();
        }
    });

    console.log('Popup icon script injected and ready.');
})();
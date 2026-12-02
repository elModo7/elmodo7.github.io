# Victor's DevLog / Portfolio
Made *from scratch*, Boostrap based **no-database article framework** to showcase my projects.
Uses **JSON files** to *dynamically generate article pages*.


Basically a *very minified* version of my:
- Life as a dev.
- Work projects.
- **Personal projects.**
- Code pills (useful tips & tricks).

> **Note:** I have **A TON** of _unreleased projects_ that I have worked on over the years:
> <br>Some projects are old, code quality may vary from project to project.
> <br>All in all it shows how I have been **improving over the years** and this site is a way for having a **_backlog_** or "time machine" for old projects while also serving as **my portfolio**.


## Article covers

Keep using `img` for a single cover. To rotate several covers, add `imageGallery`
to the article's record in `static/data/`. List the images in display order.

```json
{
    "imageGallery": {
        "images": [
            "static/img/personal_projects/ahk_voice_commands_1.jpg",
            "static/img/personal_projects/ahk_voice_commands_2.jpg"
        ],
        "intervalMs": 4000,
        "fadeMs": 650
    }
}
```

`intervalMs` is how long each image stays fully visible. `fadeMs` controls the
transition. Set it to `0` for an instant change. The defaults are 4000 and 650
milliseconds. Article pages show their cover and offer image selection and
playback controls when there are several images. With reduced motion enabled,
images change only when selected.
The Personal Projects list offers an **Animate covers** switch for visitors who
want to enable its slideshows while reduced motion is active.

## Web Preview:
### About
![image](https://github.com/user-attachments/assets/7d47c989-8694-400d-a770-63bf7ccdf07e)

### Work Projects
![image](https://github.com/user-attachments/assets/1fa263c2-9c9a-4e04-acb1-2fe8e637fc13)

### Personal Projects
![image](https://github.com/user-attachments/assets/966630b7-8cb6-42ac-aac6-11030341f283)

### Article Example: GB Library
![image](https://github.com/user-attachments/assets/1b38e9a6-5ec9-46b9-9419-e7b96a7ddcad)

### Article Example: SSH Tunnel Manager
![image](https://github.com/user-attachments/assets/ad339a51-59c0-41d4-bc73-939fa594a971)
